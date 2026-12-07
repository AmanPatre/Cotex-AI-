/*
  Warnings:

  - Added the required column `messageId` to the `Artifacts` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Artifacts" ADD COLUMN     "messageId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Artifacts_messageId_idx" ON "Artifacts"("messageId");

-- AddForeignKey
ALTER TABLE "Artifacts" ADD CONSTRAINT "Artifacts_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "Message"("id") ON DELETE CASCADE ON UPDATE CASCADE;
