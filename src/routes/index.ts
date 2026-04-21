import * as AuthController from "$controllers/rest/AuthController"
import { response_not_found, response_success } from "$utils/response.utils"
import * as AuthValidation from "$validations/AuthValidations"
import { Context, Hono } from "hono"
import RoutesRegistry from "./registry"

const router = new Hono()

router.post("/login", AuthValidation.validateLoginDTO, AuthController.login)

router.route("/users", RoutesRegistry.UserRoutes)
router.route("/vouchers", RoutesRegistry.VouchersRoutes)

router.get("/", (c: Context) => {
    return response_success(c, "main routes!")
})

router.all("*", (c: Context) => {
    return response_not_found(c)
})

export default router
