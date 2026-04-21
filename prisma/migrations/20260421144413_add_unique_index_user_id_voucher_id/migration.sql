/*
  Warnings:

  - A unique constraint covering the columns `[user_id,voucher_id]` on the table `claims` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "claims_user_id_voucher_id_key" ON "public"."claims"("user_id", "voucher_id");
