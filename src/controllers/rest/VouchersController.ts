import { Request, Response } from "express"
import * as VouchersService from "$services/VouchersService"
import { handleServiceErrorWithResponse, response_created, response_success } from "$utils/response.utils"
import { FiltersVoucherClaims, VouchersDTO } from "$entities/Vouchers"
import { ClaimStatus } from "../../../generated/prisma/client"
import { RedeemVoucherDTO } from "$entities/Claims"

export async function create(req: Request, res: Response): Promise<void> {
    const data: VouchersDTO = req.body

    const serviceResponse = await VouchersService.create(data)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(res, serviceResponse)
    }

    return response_created(res, serviceResponse.data, "Successfully created new Vouchers!")
}

export async function getByCode(req: Request, res: Response): Promise<void> {
    const code = req.params.code as string

    const serviceResponse = await VouchersService.getByCode(code)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(res, serviceResponse)
    }

    return response_success(res, serviceResponse.data, "Successfully fetched Vouchers by code!")
}

export async function getClaims(req: Request, res: Response): Promise<void> {
    const voucherCode = req.params.code as string
    const page: number = Number(req.query.page) || 1
    const limit: number = Number(req.query.limit) || 10
    const status: ClaimStatus = req.query.status as ClaimStatus

    const filters: FiltersVoucherClaims = {
        page,
        limit,
        status,
    }

    const serviceResponse = await VouchersService.getClaims(voucherCode, filters)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(res, serviceResponse)
    }

    return response_success(res, serviceResponse.data, "Successfully fetched Vouchers claims!")
}

export async function getReportSummary(req: Request, res: Response): Promise<void> {
    const serviceResponse = await VouchersService.getReportSummary()

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(res, serviceResponse)
    }

    return response_success(res, serviceResponse.data, "Successfully fetched Vouchers report summary!")
}

export async function claimVoucher(req: Request, res: Response): Promise<void> {
    const voucherCode = req.params.code as string
    const { user_id }: { user_id: string } = req.body

    const serviceResponse = await VouchersService.claimVoucher(voucherCode, user_id)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(res, serviceResponse)
    }

    return response_created(res, serviceResponse.data, "Successfully claimed Voucher!")
}

export async function redeemVoucher(req: Request, res: Response): Promise<void> {
    const voucherCode = req.params.code as string
    const data: RedeemVoucherDTO = req.body

    const serviceResponse = await VouchersService.redeemVoucher(voucherCode, data)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(res, serviceResponse)
    }

    return response_success(res, serviceResponse.data, "Successfully redeemed Voucher!")
}
