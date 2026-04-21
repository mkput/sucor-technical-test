/*
  Warnings:

  - You are about to drop the column `discounted_amount` on the `claims` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."claims" DROP COLUMN "discounted_amount",
ADD COLUMN     "discount_applied" INTEGER,
ADD COLUMN     "final_amount" INTEGER;
