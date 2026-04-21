import { Router } from "express"
import * as VouchersController from "$controllers/rest/VouchersController"
import * as AuthMiddleware from "$middlewares/authMiddleware"
import * as VouchersValidation from "$validations/VouchersValidation"
import * as IdempotencyMiddleware from "$middlewares/idempotencyMiddleware"
import { slidingWindowRateLimit } from "$middlewares/rateLimitMiddleware"

const claimRateLimit = slidingWindowRateLimit(5, 60, "voucher_claim")

const VouchersRoutes = Router()

VouchersRoutes.get("/report/summary", AuthMiddleware.checkJwt, VouchersController.getReportSummary)

VouchersRoutes.get("/:code", AuthMiddleware.checkJwt, VouchersController.getByCode)

VouchersRoutes.get("/:code/claims", AuthMiddleware.checkJwt, VouchersController.getClaims)

VouchersRoutes.post("/", AuthMiddleware.checkJwt, VouchersValidation.validateVouchersSchema, VouchersController.create)

VouchersRoutes.post("/:code/claims", AuthMiddleware.checkJwt, claimRateLimit, VouchersValidation.validateClaimVoucherSchema, VouchersController.claimVoucher)

VouchersRoutes.post("/:code/redeem", AuthMiddleware.checkJwt, IdempotencyMiddleware.idempotency, VouchersValidation.validateRedeemVoucherSchema, VouchersController.redeemVoucher)

export default VouchersRoutes
