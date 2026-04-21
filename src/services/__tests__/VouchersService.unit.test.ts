import { claimVoucher } from "$services/VouchersService"
import * as VouchersRepository from "$repositories/VouchersRepository"
import * as ClaimsRepository from "$repositories/ClaimsRepository"
import { Prisma } from "../../../generated/prisma/client"

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockTx = {} as Prisma.TransactionClient

jest.mock("$pkg/prisma", () => ({
    prisma: {
        $transaction: jest.fn((cb: (tx: Prisma.TransactionClient) => Promise<any>) => cb(mockTx)),
    },
}))

jest.mock("$repositories/VouchersRepository", () => ({
    lockByCode: jest.fn(),
}))

jest.mock("$repositories/ClaimsRepository", () => ({
    getByUserIdAndVoucherIdInTx: jest.fn(),
    getUsesVoucherInTx: jest.fn(),
    createInTx: jest.fn(),
}))

jest.mock("$pkg/logger", () => ({
    default: { error: jest.fn(), info: jest.fn(), warn: jest.fn() },
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const mockLockByCode = VouchersRepository.lockByCode as jest.MockedFunction<typeof VouchersRepository.lockByCode>
const mockGetExistingClaim = ClaimsRepository.getByUserIdAndVoucherIdInTx as jest.MockedFunction<typeof ClaimsRepository.getByUserIdAndVoucherIdInTx>
const mockGetUses = ClaimsRepository.getUsesVoucherInTx as jest.MockedFunction<typeof ClaimsRepository.getUsesVoucherInTx>
const mockCreateInTx = ClaimsRepository.createInTx as jest.MockedFunction<typeof ClaimsRepository.createInTx>

const VOUCHER_CODE = "PROMO10"
const USER_ID = "user-001"

const makeVoucher = (overrides: Partial<Record<string, any>> = {}) => ({
    id: "voucher-001",
    code: VOUCHER_CODE,
    discount_type: "PERCENT" as any,
    discount_value: 10,
    max_uses: 1,
    min_transaction_amount: 0,
    expired_at: new Date(Date.now() + 86_400_000), // tomorrow
    created_at: new Date(),
    updated_at: new Date(),
    ...overrides,
})

const makeClaim = () => ({
    id: "claim-001",
    user_id: USER_ID,
    voucher_id: "voucher-001",
    status: "CLAIMED" as any,
    original_amount: null,
    discount_applied: null,
    final_amount: null,
    redeemed_at: null,
    created_at: new Date(),
    updated_at: new Date(),
})

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("VouchersService.claimVoucher — unit", () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it("returns 404 when voucher code does not exist", async () => {
        mockLockByCode.mockResolvedValue(null)

        const result = await claimVoucher(VOUCHER_CODE, USER_ID)

        expect(result.status).toBe(false)
        expect(result.err?.code).toBe(404)
        expect(result.err?.message).toBe("Invalid Voucher Code")
    })

    it("returns 400 when voucher is expired", async () => {
        mockLockByCode.mockResolvedValue(
            makeVoucher({ expired_at: new Date(Date.now() - 1000) }) // yesterday
        )

        const result = await claimVoucher(VOUCHER_CODE, USER_ID)

        expect(result.status).toBe(false)
        expect(result.err?.code).toBe(400)
        expect(result.err?.message).toBe("Voucher has expired")
    })

    it("returns 400 when user has already claimed this voucher", async () => {
        mockLockByCode.mockResolvedValue(makeVoucher())
        mockGetExistingClaim.mockResolvedValue(makeClaim())

        const result = await claimVoucher(VOUCHER_CODE, USER_ID)

        expect(result.status).toBe(false)
        expect(result.err?.code).toBe(400)
        expect(result.err?.message).toBe("Voucher already claimed")
    })

    it("returns 400 when voucher has reached its maximum uses", async () => {
        mockLockByCode.mockResolvedValue(makeVoucher({ max_uses: 1 }))
        mockGetExistingClaim.mockResolvedValue(null)
        mockGetUses.mockResolvedValue(1) // already used once

        const result = await claimVoucher(VOUCHER_CODE, USER_ID)

        expect(result.status).toBe(false)
        expect(result.err?.code).toBe(400)
        expect(result.err?.message).toBe("Voucher has reached the maximum uses")
    })

    it("returns the created claim when all checks pass", async () => {
        const claim = makeClaim()
        mockLockByCode.mockResolvedValue(makeVoucher({ max_uses: 5 }))
        mockGetExistingClaim.mockResolvedValue(null)
        mockGetUses.mockResolvedValue(0)
        mockCreateInTx.mockResolvedValue(claim)

        const result = await claimVoucher(VOUCHER_CODE, USER_ID)

        expect(result.status).toBe(true)
        expect(result.data).toEqual(claim)
        expect(mockCreateInTx).toHaveBeenCalledWith(mockTx, {
            user_id: USER_ID,
            voucher_id: "voucher-001",
        })
    })
})
