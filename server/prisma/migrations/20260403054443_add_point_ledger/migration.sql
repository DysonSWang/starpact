-- CreateTable
CREATE TABLE "point_ledger" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "taskId" TEXT,
    "fromUserId" TEXT,
    "toUserId" TEXT,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "point_ledger_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "point_ledger_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "point_ledger_fromUserId_fkey" FOREIGN KEY ("fromUserId") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_tasks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'DAILY',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "rewardPoints" INTEGER NOT NULL DEFAULT 0,
    "useOwnPoints" BOOLEAN NOT NULL DEFAULT false,
    "rewardPayerId" TEXT,
    "relationshipId" TEXT,
    "isShared" BOOLEAN NOT NULL DEFAULT false,
    "repeatType" TEXT,
    "repeatConfig" TEXT,
    "dueDate" DATETIME,
    "completedAt" DATETIME,
    "reviewedBy" TEXT,
    "reviewedAt" DATETIME,
    "reviewStatus" TEXT,
    "reviewComment" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "tasks_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_tasks" ("completedAt", "createdAt", "description", "dueDate", "id", "isShared", "relationshipId", "repeatConfig", "repeatType", "reviewComment", "reviewStatus", "reviewedAt", "reviewedBy", "rewardPoints", "status", "title", "type", "updatedAt", "userId") SELECT "completedAt", "createdAt", "description", "dueDate", "id", "isShared", "relationshipId", "repeatConfig", "repeatType", "reviewComment", "reviewStatus", "reviewedAt", "reviewedBy", "rewardPoints", "status", "title", "type", "updatedAt", "userId" FROM "tasks";
DROP TABLE "tasks";
ALTER TABLE "new_tasks" RENAME TO "tasks";
CREATE INDEX "tasks_userId_idx" ON "tasks"("userId");
CREATE INDEX "tasks_status_idx" ON "tasks"("status");
CREATE INDEX "tasks_relationshipId_idx" ON "tasks"("relationshipId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "point_ledger_userId_idx" ON "point_ledger"("userId");

-- CreateIndex
CREATE INDEX "point_ledger_taskId_idx" ON "point_ledger"("taskId");

-- CreateIndex
CREATE INDEX "point_ledger_type_idx" ON "point_ledger"("type");

-- CreateIndex
CREATE INDEX "point_ledger_createdAt_idx" ON "point_ledger"("createdAt");
