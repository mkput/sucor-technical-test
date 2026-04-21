import { Context, Next } from "hono"
import { response_bad_request } from "$utils/response.utils"
import { VouchersDTO } from "$entities/Vouchers"
import * as Helpers from "./helper"
import { VouchersSchema } from "./schema/VouchersSchema"
import { prisma } from "$pkg/prisma"

export async function validateVouchersSchema(c: Context, next: Next) {
    const data: VouchersDTO = await c.req.json()
    let invalidFields: Helpers.ErrorStructure[] = Helpers.validateSchema(VouchersSchema, data)

    if (invalidFields.length > 0) {
        return response_bad_request(c, "Validation Error", invalidFields)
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
        return response_bad_request(c, "Validation Error", invalidFields)
    }

    await next()
}
