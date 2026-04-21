import { Context, TypedResponse } from "hono"
import * as VouchersService from "$services/VouchersService"
import { handleServiceErrorWithResponse, response_created, response_success } from "$utils/response.utils"
import { FiltersVoucherClaims, VouchersDTO } from "$entities/Vouchers"
import { ClaimStatus } from "../../../generated/prisma/client"

export async function create(c: Context): Promise<TypedResponse> {
    const data: VouchersDTO = await c.req.json()

    const serviceResponse = await VouchersService.create(data)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(c, serviceResponse)
    }

    return response_created(c, serviceResponse.data, "Successfully created new Vouchers!")
}

export async function getByCode(c: Context): Promise<TypedResponse> {
    const code = c.req.param("code")

    const serviceResponse = await VouchersService.getByCode(code)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(c, serviceResponse)
    }

    return response_success(c, serviceResponse.data, "Successfully fetched Vouchers by code!")
}

export async function getClaims(c: Context): Promise<TypedResponse> {
    const voucherCode = c.req.param("code")
    const page: number = Number(c.req.query("page")) || 1
    const limit: number = Number(c.req.query("limit")) || 10
    const status: ClaimStatus = c.req.query("status") as ClaimStatus

    const filters: FiltersVoucherClaims = {
        page,
        limit,
        status,
    }

    const serviceResponse = await VouchersService.getClaims(voucherCode, filters)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(c, serviceResponse)
    }

    return response_success(c, serviceResponse.data, "Successfully fetched Vouchers claims!")
}

export async function getReportSummary(c: Context): Promise<TypedResponse> {
    const serviceResponse = await VouchersService.getReportSummary()

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(c, serviceResponse)
    }

    return response_success(c, serviceResponse.data, "Successfully fetched Vouchers report summary!")
}
