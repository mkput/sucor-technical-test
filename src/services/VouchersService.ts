import { Claims, Vouchers } from "../../generated/prisma/client"
import { FiltersVoucherClaims, VouchersDTO, VouchersReportSummary } from "$entities/Vouchers"
import * as VouchersRepository from "$repositories/VouchersRepository"
import { HandleServiceResponseCustomError, HandleServiceResponseSuccess, ResponseStatus, ServiceResponse } from "$entities/Service"
import Logger from "$pkg/logger"
import * as ClaimsRepository from "$repositories/ClaimsRepository"
import { PaginationResult } from "$entities/Pagination"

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
