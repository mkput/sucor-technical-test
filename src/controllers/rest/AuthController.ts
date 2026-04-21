import { UserLoginDTO } from "$entities/User"
import * as AuthService from "$services/AuthService"
import { handleServiceErrorWithResponse, response_success } from "$utils/response.utils"
import { Request, Response } from "express"

export async function login(req: Request, res: Response): Promise<void> {
    const data: UserLoginDTO = req.body
    const serviceResponse = await AuthService.logIn(data)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(res, serviceResponse)
    }

    return response_success(res, serviceResponse.data, "Successfully Logged In!")
}
