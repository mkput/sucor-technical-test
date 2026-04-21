import { Claims, ClaimStatus, DiscountType, Vouchers } from "../../generated/prisma/client"
import { FiltersVoucherClaims, VouchersDTO, VouchersReportSummary } from "$entities/Vouchers"
import * as VouchersRepository from "$repositories/VouchersRepository"
import { HandleServiceResponseCustomError, HandleServiceResponseSuccess, ResponseStatus, ServiceResponse } from "$entities/Service"
import Logger from "$pkg/logger"
import * as ClaimsRepository from "$repositories/ClaimsRepository"
import { PaginationResult } from "$entities/Pagination"
import { ClaimDAO, RedeemClaimDAO, RedeemVoucherDTO } from "$entities/Claims"
import { prisma } from "$pkg/prisma"

class VoucherClaimError extends Error {
    constructor(public message: string, public code: number) {
        super(message)
    }
}

export async function create(data: VouchersDTO): Promise<ServiceResponse<Vouchers | {}>> {
    try {
        const createdData = await VouchersRepository.create(data)
        return HandleServiceResponseSuccess(createdData)
    } catch (err) {
        Logger.error(`VouchersService.create : `, {
            error: err,
        })
        return HandleServiceResponseCustomError("Internal Server Error", 500)
    }
}

export async function getByCode(code: string): Promise<ServiceResponse<Vouchers | {}>> {
    try {
        let vouchers = await VouchersRepository.getByCode(code)

        if (!vouchers) return HandleServiceResponseCustomError("Invalid Code", ResponseStatus.NOT_FOUND)

        return HandleServiceResponseSuccess(vouchers)
    } catch (err) {
        Logger.error(`VouchersService.getByCode`, {
            error: err,
        })
        return HandleServiceResponseCustomError("Internal Server Error", 500)
    }
}

export type GetClaimsResponse = PaginationResult<Claims>
export async function getClaims(voucherCode: string, filters: FiltersVoucherClaims): Promise<ServiceResponse<GetClaimsResponse | {}>> {
    try {
        const voucher = await VouchersRepository.getByCode(voucherCode)
        if (!voucher) return HandleServiceResponseCustomError("Invalid Voucher Code", ResponseStatus.NOT_FOUND)

        const claims = await ClaimsRepository.getByVoucherId(voucher.id, filters)

        return HandleServiceResponseSuccess(claims)
    } catch (err) {
        Logger.error(`VouchersService.getClaims`, {
            error: err,
        })
        return HandleServiceResponseCustomError("Internal Server Error", 500)
    }
}

export async function getReportSummary(): Promise<ServiceResponse<VouchersReportSummary[] | {}>> {
    try {
        const reportSummary = await VouchersRepository.getReportSummary()
        return HandleServiceResponseSuccess(reportSummary as VouchersReportSummary[])
    } catch (err) {
        Logger.error(`VouchersService.getReportSummary`, {
            error: err,
        })
        return HandleServiceResponseCustomError("Internal Server Error", 500)
    }
}

export async function claimVoucher(voucherCode: string, user_id: string): Promise<ServiceResponse<Claims | {}>> {
    try {
        const claims = await prisma.$transaction(async (tx) => {
            //row-level lock on the voucher
            const voucher = await VouchersRepository.lockByCode(tx, voucherCode)
            if (!voucher) throw new VoucherClaimError("Invalid Voucher Code", ResponseStatus.NOT_FOUND)

            if (voucher.expired_at < new Date()) throw new VoucherClaimError("Voucher has expired", ResponseStatus.BAD_REQUEST)

            const existingClaim = await ClaimsRepository.getByUserIdAndVoucherIdInTx(tx, user_id, voucher.id)
            if (existingClaim) throw new VoucherClaimError("Voucher already claimed", ResponseStatus.BAD_REQUEST)

            // Count is read inside the lock — guaranteed to reflect all committed claims
            const voucherUses = await ClaimsRepository.getUsesVoucherInTx(tx, voucher.id)
            if (voucherUses >= voucher.max_uses) throw new VoucherClaimError("Voucher has reached the maximum uses", ResponseStatus.BAD_REQUEST)

            const claimData: ClaimDAO = {
                user_id: user_id,
                voucher_id: voucher.id,
            }

            return await ClaimsRepository.createInTx(tx, claimData)
        })

        return HandleServiceResponseSuccess(claims)
    } catch (err) {
        if (err instanceof VoucherClaimError) {
            return HandleServiceResponseCustomError(err.message, err.code)
        }

        Logger.error(`VouchersService.claimVoucher`, { error: err })
        return HandleServiceResponseCustomError("Internal Server Error", 500)
    }
}

export async function redeemVoucher(voucherCode: string, data: RedeemVoucherDTO): Promise<ServiceResponse<Claims | {}>> {
    try {
        const voucher = await VouchersRepository.getByCode(voucherCode)
        if (!voucher) return HandleServiceResponseCustomError("Invalid Voucher Code", ResponseStatus.NOT_FOUND)

        const voucherClaim = await ClaimsRepository.getByUserIdAndVoucherId(data.user_id, voucher.id)
        if (!voucherClaim) return HandleServiceResponseCustomError("Voucher not claimed", ResponseStatus.BAD_REQUEST)
        if (voucherClaim.status === ClaimStatus.REDEEMED)
            return HandleServiceResponseCustomError("Voucher already redeemed", ResponseStatus.BAD_REQUEST)
        if (voucher.min_transaction_amount > data.transaction_amount)
            return HandleServiceResponseCustomError("Transaction amount is less than the minimum transaction amount", ResponseStatus.BAD_REQUEST)

        const discountedAmount = calculateDiscountedAmount(voucher, data.transaction_amount)
        const redeemData: RedeemClaimDAO = {
            user_id: data.user_id,
            voucher_id: voucher.id,
            original_amount: data.transaction_amount,
            discount_applied: data.transaction_amount - discountedAmount,
            final_amount: discountedAmount,
            redeemed_at: new Date(),
        }

        await ClaimsRepository.redeemVoucher(voucherClaim.id, redeemData)

        return HandleServiceResponseSuccess({
            original_amount: data.transaction_amount,
            discount_applied: discountedAmount,
            final_amount: data.transaction_amount - discountedAmount,
            redeemed_at: new Date(),
        })
    } catch (err) {
        Logger.error(`VouchersService.redeemVoucher`, { error: err })
        return HandleServiceResponseCustomError("Internal Server Error", 500)
    }
}

function calculateDiscountedAmount(voucher: Vouchers, transactionAmount: number): number {
    if (voucher.discount_type === DiscountType.PERCENT) {
        return transactionAmount * (voucher.discount_value / 100)
    }
    return transactionAmount - voucher.discount_value
}
