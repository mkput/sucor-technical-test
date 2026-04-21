import { UserCreateDTO, UserUpdateDTO } from "$entities/User"
import * as UserService from "$services/UserService"
import { handleServiceErrorWithResponse, response_created, response_success } from "$utils/response.utils"
import * as EzFilter from "@nodewave/prisma-ezfilter"
import { Request, Response } from "express"

export async function create(req: Request, res: Response): Promise<void> {
    const data: UserCreateDTO = req.body

    const serviceResponse = await UserService.create(data)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(res, serviceResponse)
    }

    return response_created(res, serviceResponse.data, "Successfully created new User!")
}

export async function getAll(req: Request, res: Response): Promise<void> {
    const filters: EzFilter.FilteringQuery = EzFilter.extractQueryFromParams(req.query as Record<string, string>)

    const serviceResponse = await UserService.getAll(filters)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(res, serviceResponse)
    }

    return response_success(res, serviceResponse.data, "Successfully fetched all User!")
}

export async function getById(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string

    const serviceResponse = await UserService.getById(id)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(res, serviceResponse)
    }

    return response_success(res, serviceResponse.data, "Successfully fetched indikator kerja by id!")
}

export async function update(req: Request, res: Response): Promise<void> {
    const data: UserUpdateDTO = req.body
    const id = req.params.id as string

    const serviceResponse = await UserService.update(id, data)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(res, serviceResponse)
    }

    return response_success(res, serviceResponse.data, "Successfully updated User!")
}

export async function deleteById(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string

    const serviceResponse = await UserService.deleteById(id)

    if (!serviceResponse.status) {
        return handleServiceErrorWithResponse(res, serviceResponse)
    }

    return response_success(res, serviceResponse.data, "Successfully deleted User!")
}
