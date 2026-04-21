import { ClaimStatus, DiscountType } from "../../generated/prisma/client"
import { Filters } from "./Filters"

export interface VouchersDTO {
    id: string
    code: string
    discount_type: DiscountType
    discount_value: number
    max_uses: number
    min_transaction_amount: number
    expired_at: Date
}

export interface FiltersVoucherClaims extends Filters {
    status?: ClaimStatus
}

export interface VouchersReportSummary {
    code: string
    total_claims: number
    total_redeemed: number
    total_discounted_granted: number
    average_discounted_granted: number
}
