import { ulid } from "ulid"
import { Claims, ClaimStatus, Prisma } from "../../generated/prisma/client"
import { ClaimDAO, RedeemClaimDAO } from "$entities/Claims"
import { FiltersVoucherClaims } from "$entities/Vouchers"
import { prisma } from "$pkg/prisma"
import { PaginationResult } from "$entities/Pagination"

export async function create(data: ClaimDAO) {
    return await prisma.claims.create({
        data: {
            id: ulid(),
            user_id: data.user_id,
            voucher_id: data.voucher_id,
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

export async function getUsesVoucher(voucherId: string) {
    return await prisma.claims.count({
        where: {
            voucher_id: voucherId,
        },
    })
}

export async function getByUserIdAndVoucherId(userId: string, voucherId: string) {
    return await prisma.claims.findUnique({
        where: {
            user_id_voucher_id: {
                user_id: userId,
                voucher_id: voucherId,
            },
        },
    })
}

export async function createInTx(tx: Prisma.TransactionClient, data: ClaimDAO) {
    return await tx.claims.create({
        data: {
            id: ulid(),
            user_id: data.user_id,
            voucher_id: data.voucher_id,
        },
    })
}

export async function getUsesVoucherInTx(tx: Prisma.TransactionClient, voucherId: string) {
    return await tx.claims.count({
        where: {
            voucher_id: voucherId,
        },
    })
}

export async function getByUserIdAndVoucherIdInTx(tx: Prisma.TransactionClient, userId: string, voucherId: string) {
    return await tx.claims.findUnique({
        where: {
            user_id_voucher_id: {
                user_id: userId,
                voucher_id: voucherId,
            },
        },
    })
}

export async function redeemVoucher(voucherClaimId: string, data: RedeemClaimDAO) {
    return await prisma.claims.update({
        where: {
            id: voucherClaimId,
        },
        data: {
            ...data,
            status: ClaimStatus.REDEEMED,
        },
    })
}
