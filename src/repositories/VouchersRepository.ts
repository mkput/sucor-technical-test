import { prisma } from "$pkg/prisma"
import { VouchersDTO } from "$entities/Vouchers"
import { Prisma, Vouchers } from "../../generated/prisma/client"

export async function create(data: VouchersDTO) {
    return await prisma.vouchers.create({
        data,
    })
}

export async function getByCode(code: string) {
    return await prisma.vouchers.findUnique({
        where: {
            code,
        },
    })
}

export async function lockByCode(tx: Prisma.TransactionClient, code: string): Promise<Vouchers | null> {
    const result = await tx.$queryRaw<Vouchers[]>`
        SELECT * FROM vouchers WHERE code = ${code} FOR UPDATE
    `
    return result[0] ?? null
}

export async function getReportSummary() {
    return await prisma.$queryRaw`
        SELECT
            v.code,
            COUNT(c.id)::int AS total_claims,
            COUNT(c.id) FILTER (WHERE c.status = 'REDEEMED')::int AS total_redeemed,
            SUM(c.discounted_amount)::float AS total_discounted_granted,
            AVG(c.discounted_amount)::float AS average_discounted_granted
        FROM vouchers v
        LEFT JOIN claims c ON v.id = c.voucher_id
        GROUP BY v.id
        ORDER BY v.created_at DESC
    `
}
