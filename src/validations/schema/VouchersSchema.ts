import { z } from "zod"
import { DiscountType } from "../../../generated/prisma/client"
export const VouchersSchema = z
    .strictObject({
        code: z.string({ required_error: "code is required" }),
        discount_type: z.nativeEnum(DiscountType, { required_error: "discount_type is required" }),
        discount_value: z.number({ required_error: "discount_value is required" }),
        max_uses: z.number({ required_error: "max_uses is required" }),
        min_transaction_amount: z.number({ required_error: "min_transaction_amount is required" }),
        expired_at: z
            .string({ required_error: "expired_at is required" })
            .datetime({ message: "expired_at must be a valid ISO 8601 datetime" })
            .transform((val) => new Date(val)),
    })
    .strict()
    .superRefine((data, ctx) => {
        if (data.discount_type === DiscountType.PERCENT && (data.discount_value > 100 || data.discount_value < 0)) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "discount_value must be between 0 and 100",
                path: ["discount_value"],
            })
        }
    })

export const ClaimVoucherSchema = z
    .strictObject({
        user_id: z.string({ required_error: "user_id is required" }),
    })
    .strict()

export const RedeemVoucherSchema = z
    .strictObject({
        user_id: z.string({ required_error: "user_id is required" }),
        transaction_amount: z.number({ required_error: "transaction_amount is required" }),
    })
    .strict()
