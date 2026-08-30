/*
  Warnings:

  - You are about to drop the `news_likes` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "news_likes" DROP CONSTRAINT "news_likes_newsId_fkey";

-- DropForeignKey
ALTER TABLE "news_likes" DROP CONSTRAINT "news_likes_userId_fkey";

-- AlterTable
ALTER TABLE "news_translations" ADD COLUMN     "subtitle" TEXT;

-- DropTable
DROP TABLE "news_likes";
