import { response_bad_request } from "$utils/response.utils"
import { VouchersDTO } from "$entities/Vouchers"
import * as Helpers from "./helper"
import { ClaimVoucherSchema, RedeemVoucherSchema, VouchersSchema } from "./schema/VouchersSchema"
import { prisma } from "$pkg/prisma"
import { NextFunction, Request, Response } from "express"
import { RedeemVoucherDTO } from "$entities/Claims"

export async function validateVouchersSchema(req: Request, res: Response, next: NextFunction) {
    const data: VouchersDTO = req.body
    let invalidFields: Helpers.ErrorStructure[] = Helpers.validateSchema(VouchersSchema, data)

    if (invalidFields.length > 0) {
        return response_bad_request(res, "Validation Error", invalidFields)
    }

    const voucherCodeExist = await prisma.vouchers.findUnique({
        where: {
            code: data.code,
        },
    })

    if (voucherCodeExist) {
        invalidFields.push({ field: "code", message: "Voucher code already exists" })
    }

    if (invalidFields.length > 0) {
        return response_bad_request(res, "Validation Error", invalidFields)
    }

    next()
}

export async function validateClaimVoucherSchema(req: Request, res: Response, next: NextFunction) {
    const data: { user_id: string } = req.body
    let invalidFields: Helpers.ErrorStructure[] = Helpers.validateSchema(ClaimVoucherSchema, data)

    if (invalidFields.length > 0) {
        return response_bad_request(res, "Validation Error", invalidFields)
    }

    const user = await prisma.user.findUnique({
        where: {
            id: data.user_id,
        },
    })
    if (!user) {
        return response_bad_request(res, "Validation Error", [{ field: "user_id", message: "User not found" }])
    }

    if (invalidFields.length > 0) {
        return response_bad_request(res, "Validation Error", invalidFields)
    }

    next()
}

export async function validateRedeemVoucherSchema(req: Request, res: Response, next: NextFunction) {
    const data: RedeemVoucherDTO = req.body
    let invalidFields: Helpers.ErrorStructure[] = Helpers.validateSchema(RedeemVoucherSchema, data)

    if (invalidFields.length > 0) {
        return response_bad_request(res, "Validation Error", invalidFields)
    }

    const user = await prisma.user.findUnique({
        where: {
            id: data.user_id,
        },
    })
    if (!user) {
        return response_bad_request(res, "Validation Error", [{ field: "user_id", message: "User not found" }])
    }

    if (invalidFields.length > 0) {
        return response_bad_request(res, "Validation Error", invalidFields)
    }

    next()
}
