export interface ClaimDAO {
    user_id: string
    voucher_id: string
}

export interface RedeemClaimDAO {
    user_id: string
    voucher_id: string
    original_amount: number
    discount_applied: number
    final_amount: number
    redeemed_at: Date
}

export interface RedeemVoucherDTO {
    user_id: string
    transaction_amount: number
}
