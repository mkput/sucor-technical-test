import { response_forbidden, response_internal_server_error, response_unauthorized } from "$utils/response.utils"
import { transformRoleToEnumRole } from "$utils/user.utils"
import { NextFunction, Request, Response } from "express"
import jwt from "jsonwebtoken"
import { Roles } from "../../generated/prisma/client"

export async function checkJwt(req: Request, res: Response, next: NextFunction) {
    const token = req.headers.authorization?.split(" ")[1]
    const JWT_SECRET = process.env.JWT_SECRET ?? ""
    if (!token) {
        return response_unauthorized(res, "Token should be provided")
    }

    try {
        const decodedValue = jwt.verify(token, JWT_SECRET)
        res.locals.jwtPayload = decodedValue
    } catch (err) {
        console.log(err)
        return response_unauthorized(res, (err as Error).message)
    }
    next()
}

export function checkRole(roles: Roles[]) {
    return async (req: Request, res: Response, next: NextFunction) => {
        const role = transformRoleToEnumRole(res.locals.jwtPayload.role)

        try {
            if (roles.includes(role)) {
                next()
            } else {
                return response_forbidden(res, "Forbidden Action!")
            }
        } catch (err) {
            return response_internal_server_error(res, (err as Error).message)
        }
    }
}
