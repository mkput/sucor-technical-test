import { Roles } from "../../generated/prisma/client"

export interface UserJWTDAO {
    id: string
    email: string
    full_name: string
    role: Roles
}

export interface UserCreateDTO {
    id: string
    full_name: string
    email: string
    password: string
    role: Roles
}

export interface UserLoginDTO {
    email: string
    password: string
}

export interface UserUpdateDTO {
    full_name: string
    email: string
    role: Roles
}

export interface UserDTO {
    id: string
    full_name: string
    email: string
}

// Exclude keys from user
export function exclude<User, Key extends keyof User>(user: User, ...keys: Key[]): Omit<User, Key> {
    for (let key of keys) {
        delete user[key]
    }
    return user
}
