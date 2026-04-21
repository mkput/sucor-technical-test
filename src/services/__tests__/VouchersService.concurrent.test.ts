/**
 * Concurrent integration test for claimVoucher.
 *
 * Requires a real PostgreSQL connection (DATABASE_URL env var).
 * Run separately from unit tests:
 *   npx jest --testPathPattern="VouchersService.concurrent"
 */

import { prisma } from "$pkg/prisma"
import { claimVoucher } from "$services/VouchersService"
import { ulid } from "ulid"

// ---------------------------------------------------------------------------
// Seed helpers
// ---------------------------------------------------------------------------

const TEST_PREFIX = `test_concurrent_${ulid()}`

async function seedVoucher(maxUses: number) {
    return prisma.vouchers.create({
        data: {
            id: ulid(),
            code: `${TEST_PREFIX}_voucher`,
            discount_type: "PERCENT",
            discount_value: 10,
            max_uses: maxUses,
            min_transaction_amount: 0,
            expired_at: new Date(Date.now() + 86_400_000 * 7), // 7 days from now
        },
    })
}

async function seedUsers(count: number) {
    return Promise.all(
        Array.from({ length: count }, (_, i) =>
            prisma.user.create({
                data: {
                    id: ulid(),
                    full_name: `Test User ${i + 1}`,
                    email: `${TEST_PREFIX}_user${i + 1}@test.com`,
                    password: "test_placeholder_password",
                    role: "USER",
                },
            })
        )
    )
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe("VouchersService.claimVoucher — concurrent", () => {
    let voucherCode: string
    let userIds: string[]

    beforeAll(async () => {
        const voucher = await seedVoucher(1)
        const users = await seedUsers(20)

        voucherCode = voucher.code
        userIds = users.map((u) => u.id)
    }, 30_000)

    afterAll(async () => {
        // Clean up in FK-safe order: claims → vouchers → users
        await prisma.claims.deleteMany({
            where: { voucher: { code: { startsWith: TEST_PREFIX } } },
        })
        await prisma.vouchers.deleteMany({
            where: { code: { startsWith: TEST_PREFIX } },
        })
        await prisma.user.deleteMany({
            where: { email: { startsWith: TEST_PREFIX } },
        })
        await prisma.$disconnect()
    }, 30_000)

    it(
        "20 simultaneous claims on max_uses:1 voucher → exactly 1 success, 19 failures",
        async () => {
            const results = await Promise.all(
                userIds.map((userId) => claimVoucher(voucherCode, userId))
            )

            const successes = results.filter((r) => r.status === true)
            const failures = results.filter((r) => r.status === false)

            expect(successes).toHaveLength(1)
            expect(failures).toHaveLength(19)

            // All failures must be a known business error, not an internal server error
            for (const failure of failures) {
                expect(failure.err?.message).toBe("Voucher has reached the maximum uses")
                expect(failure.err?.code).toBe(400)
            }

            // Verify at DB level: only 1 claim row was inserted
            const claimsInDb = await prisma.claims.count({
                where: { voucher: { code: voucherCode } },
            })
            expect(claimsInDb).toBe(1)
        },
        30_000
    )
})
