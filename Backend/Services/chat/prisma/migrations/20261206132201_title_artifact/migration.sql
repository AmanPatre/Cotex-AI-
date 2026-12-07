/*
  Warnings:

  - Added the required column `title` to the `Artifacts` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Artifacts" ADD COLUMN     "title" TEXT NOT NULL;
