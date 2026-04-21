import { UserCreateDTO } from "$entities/User"
import { prisma } from "$pkg/prisma"
import { response_bad_request } from "$utils/response.utils"
import { NextFunction, Request, Response } from "express"
import * as Helpers from "./helper"
import { ErrorStructure } from "./helper"
import { UserValidationCreateSchema } from "./schema/UserSchema"

export async function validateCreateDTO(req: Request, res: Response, next: NextFunction) {
    const data: UserCreateDTO = req.body

    const invalidFields: ErrorStructure[] = Helpers.validateSchema(UserValidationCreateSchema, data)

    if (invalidFields.length > 0) {
        return response_bad_request(res, "Bad Request", invalidFields)
    }

    const userExist = await prisma.user.findUnique({
        where: {
            email: data.email,
        },
    })

    if (userExist != null) {
        invalidFields.push({ field: "email", message: "email already used" })
    }
    if (invalidFields.length > 0) {
        return response_bad_request(res, "Bad Request", invalidFields)
    }

    next()
}
