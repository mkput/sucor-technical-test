export interface ClaimDAO {
    user_id: string
    voucher_id: string
}

export interface RedeemClaimDAO {
    user_id: string
    voucher_id: string
    original_amount: number
    discounted_amount: number
    redeemed_at: Date
}
