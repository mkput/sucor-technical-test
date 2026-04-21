import { ulid } from "ulid"
import { Claims, ClaimStatus, Prisma } from "../../generated/prisma/client"
import { ClaimDAO } from "$entities/Claims"
import { FiltersVoucherClaims } from "$entities/Vouchers"
import { prisma } from "$pkg/prisma"
import { PaginationResult } from "$entities/Pagination"

export async function Create(tx: Prisma.TransactionClient, data: ClaimDAO) {
    return await tx.claims.create({
        data: {
            id: ulid(),
            user_id: data.user_id,
            voucher_id: data.voucher_id,
        },
    })
}

export async function UpdateStatus(tx: Prisma.TransactionClient, id: string, status: ClaimStatus) {
    return await tx.claims.update({
        where: {
            id,
        },
        data: {
            status,
        },
    })
}

export async function getByVoucherId(voucherId: string, filters: FiltersVoucherClaims): Promise<PaginationResult<Claims>> {
    const skip = (filters.page - 1) * filters.limit
    const take = filters.limit

    const [claims, totalData] = await Promise.all([
        prisma.claims.findMany({
            where: {
                voucher_id: voucherId,
                status: filters.status,
            },
            skip,
            take,
        }),
        prisma.claims.count({
            where: {
                voucher_id: voucherId,
                status: filters.status,
            },
        }),
    ])

    let totalPage = 1
    if (totalData > filters.limit) totalPage = Math.ceil(totalData / filters.limit)

    return {
        entries: claims,
        totalData,
        totalPage,
    }
}
