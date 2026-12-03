CREATE TABLE "MockTestResult" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "result" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MockTestResult_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MockTestResult_attemptId_key" ON "MockTestResult"("attemptId");
CREATE INDEX "MockTestResult_studentId_createdAt_idx" ON "MockTestResult"("studentId", "createdAt");

ALTER TABLE "MockTestResult" ADD CONSTRAINT "MockTestResult_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;
