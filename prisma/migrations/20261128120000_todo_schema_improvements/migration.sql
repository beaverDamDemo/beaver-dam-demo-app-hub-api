-- DropForeignKey
ALTER TABLE "DemoPortalTodo" DROP CONSTRAINT "DemoPortalTodo_userId_fkey";

-- AlterTable
ALTER TABLE "DemoPortalTodo" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "description" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "DemoPortalTodo_userId_idx" ON "DemoPortalTodo"("userId");

-- AddForeignKey
ALTER TABLE "DemoPortalTodo" ADD CONSTRAINT "DemoPortalTodo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "DemoPortalUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
