import { Roles } from "../../generated/prisma/client"

export function transformRoleToEnumRole(role: string) {
    switch (role) {
        case "ADMIN":
            return Roles.ADMIN
        case "SUPER_ADMIN":
            return Roles.SUPER_ADMIN
        default:
            return Roles.USER
    }
}
