import { UserLoginDTO } from "$entities/User"
import { response_bad_request } from "$utils/response.utils"
import { NextFunction, Request, Response } from "express"
import * as Helpers from "./helper"
import { ErrorStructure } from "./helper"
import { UserValidationLoginSchema } from "./schema/UserSchema"

export async function validateLoginDTO(req: Request, res: Response, next: NextFunction) {
    const data: UserLoginDTO = req.body

    const invalidFields: ErrorStructure[] = Helpers.validateSchema(UserValidationLoginSchema, data)
    if (invalidFields.length > 0) {
        return response_bad_request(res, "Bad Request", invalidFields)
    }

    next()
}
