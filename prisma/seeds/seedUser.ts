import { ulid } from "ulid"
import { PrismaClient, Roles } from "../../generated/prisma/client"

export async function seedUser(prisma: PrismaClient) {
    const countUser = await prisma.user.count({
        where: {
            role: Roles.USER,
        },
    })
    if (countUser > 0) {
        return
    }

    console.log("Seeding users...")
    await prisma.user.createMany({
        data: [
            {
                id: ulid(),
                full_name: "User",
                email: "user1@test.com",
                password: "user123",
                role: Roles.USER,
            },
            {
                id: ulid(),
                full_name: "User",
                email: "user2@test.com",
                password: "user123",
                role: Roles.USER,
            },
            {
                id: ulid(),
                full_name: "User",
                email: "user3@test.com",
                password: "user123",
                role: Roles.USER,
            },
            {
                id: ulid(),
                full_name: "User",
                email: "user4@test.com",
                password: "user123",
                role: Roles.USER,
            },
            {
                id: ulid(),
                full_name: "User",
                email: "user5@test.com",
                password: "user123",
                role: Roles.USER,
            },
        ],
    })

    console.log("Users seeded successfully")
}
