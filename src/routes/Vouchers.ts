import { Hono } from "hono"
import * as VouchersController from "$controllers/rest/VouchersController"
import * as AuthMiddleware from "$middlewares/authMiddleware"
import { Roles } from "../../generated/prisma/client"
import * as VouchersValidation from "$validations/VouchersValidation"

const VouchersRoutes = new Hono()

VouchersRoutes.get(
    "/report/summary",
    AuthMiddleware.checkJwt,
    AuthMiddleware.checkRole([Roles.ADMIN, Roles.SUPER_ADMIN]),
    VouchersController.getReportSummary
)

VouchersRoutes.get("/:code", AuthMiddleware.checkJwt, VouchersController.getByCode)

VouchersRoutes.get("/:code/claims", AuthMiddleware.checkJwt, AuthMiddleware.checkRole([Roles.ADMIN, Roles.SUPER_ADMIN]), VouchersController.getClaims)

VouchersRoutes.post(
    "/",
    AuthMiddleware.checkJwt,
    AuthMiddleware.checkRole([Roles.ADMIN, Roles.SUPER_ADMIN]),
    VouchersValidation.validateVouchersSchema,
    VouchersController.create
)

export default VouchersRoutes
