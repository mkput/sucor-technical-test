import { UserLoginDTO } from "$entities/User"
import * as AuthService from "$services/AuthService"
import { handleServiceErrorWithResponse, response_success } from "$utils/response.utils"
import { Context, TypedResponse } from "hono"

export async function login(c: Context): Promise<TypedResponse> {
    const data: UserLoginDTO = await c.req.json()
    const serviceResponse = await AuthService.logIn(data)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(c, serviceResponse)
    }

    return response_success(c, serviceResponse.data, "Successfully Logged In!")
}
