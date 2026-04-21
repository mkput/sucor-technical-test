import { Router } from "express"
import * as VouchersController from "$controllers/rest/VouchersController"
import * as AuthMiddleware from "$middlewares/authMiddleware"
import * as VouchersValidation from "$validations/VouchersValidation"

const VouchersRoutes = Router()

VouchersRoutes.get("/report/summary", AuthMiddleware.checkJwt, VouchersController.getReportSummary)

VouchersRoutes.get("/:code", AuthMiddleware.checkJwt, VouchersController.getByCode)

VouchersRoutes.get("/:code/claims", AuthMiddleware.checkJwt, VouchersController.getClaims)

VouchersRoutes.post("/", AuthMiddleware.checkJwt, VouchersValidation.validateVouchersSchema, VouchersController.create)

VouchersRoutes.post("/:code/claims", AuthMiddleware.checkJwt, VouchersValidation.validateClaimVoucherSchema, VouchersController.claimVoucher)

export default VouchersRoutes
