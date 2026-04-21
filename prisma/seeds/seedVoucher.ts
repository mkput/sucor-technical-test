import { PrismaClient } from "../../generated/prisma/client"
import { ulid } from "ulid"

export async function seedVouchers(prisma: PrismaClient) {
    const countVoucher = await prisma.vouchers.count()
    if (countVoucher > 0) {
        return
    }

    console.log("Seeding vouchers...")
    await prisma.vouchers.createMany({
        data: [
            {
                id: ulid(),
                code: "PROMO101",
                discount_type: "FLAT",
                discount_value: 100,
                max_uses: 100,
                expired_at: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3), // 3 days from now
                min_transaction_amount: 100000,
            },
            {
                id: ulid(),
                code: "PROMO102",
                discount_type: "PERCENT",
                discount_value: 10,
                max_uses: 100,
                expired_at: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3), // 3 days from now
                min_transaction_amount: 100000,
            },
            {
                id: ulid(),
                code: "PROMO103",
                discount_type: "FLAT",
                discount_value: 100,
                max_uses: 100,
                expired_at: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // 7 days from now
                min_transaction_amount: 100000,
            },
        ],
    })

    console.log("Vouchers seeded successfully")
}
