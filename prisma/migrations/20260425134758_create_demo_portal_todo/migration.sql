-- CreateTable
CREATE TABLE "DemoPortalTodo" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "DemoPortalTodo_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "DemoPortalTodo" ADD CONSTRAINT "DemoPortalTodo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "DemoPortalUser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
