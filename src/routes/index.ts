import * as AuthController from "$controllers/rest/AuthController"
import { response_not_found, response_success } from "$utils/response.utils"
import * as AuthValidation from "$validations/AuthValidations"
import { Request, Response, Router } from "express"
import RoutesRegistry from "./registry"

const router = Router()

router.post("/login", AuthValidation.validateLoginDTO, AuthController.login)

router.use("/users", RoutesRegistry.UserRoutes)
router.use("/vouchers", RoutesRegistry.VouchersRoutes)

router.get("/", (req: Request, res: Response) => {
    return response_success(res, "main routes!")
})

router.all("*splat", (req: Request, res: Response) => {
    return response_not_found(res)
})

export default router
