-- CreateTable
CREATE TABLE "decorations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" INTEGER NOT NULL,
    "warmthBonus" INTEGER NOT NULL DEFAULT 0,
    "image" TEXT,
    "type" TEXT NOT NULL DEFAULT 'FURNITURE',
    "owned" BOOLEAN NOT NULL DEFAULT true,
    "placed" BOOLEAN NOT NULL DEFAULT false,
    "position" TEXT,
    "rotation" INTEGER NOT NULL DEFAULT 0,
    "scale" REAL NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "decorations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "decorations_userId_idx" ON "decorations"("userId");
