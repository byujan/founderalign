-- CreateEnum
CREATE TYPE "ParticipantRole" AS ENUM ('HOST', 'MEMBER');

-- CreateEnum
CREATE TYPE "ParticipantStatus" AS ENUM ('IN_PROGRESS', 'SUBMITTED');

-- CreateEnum
CREATE TYPE "AnswerKind" AS ENUM ('STRUCTURED', 'OPEN', 'AOR');

-- CreateEnum
CREATE TYPE "GuideStatus" AS ENUM ('PENDING', 'GENERATING', 'DONE', 'FALLBACK');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "supabaseId" TEXT,
    "name" TEXT,
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AlignmentSession" (
    "id" TEXT NOT NULL,
    "inviteCode" TEXT NOT NULL,
    "title" TEXT,
    "createdById" TEXT NOT NULL,
    "expectedCount" INTEGER NOT NULL,
    "rosterLocked" BOOLEAN NOT NULL DEFAULT false,
    "questionsVersion" INTEGER NOT NULL DEFAULT 1,
    "paidAt" TIMESTAMP(3),
    "stripeCheckoutSessionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AlignmentSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Participant" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "role" "ParticipantRole" NOT NULL DEFAULT 'MEMBER',
    "status" "ParticipantStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Participant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Answer" (
    "id" TEXT NOT NULL,
    "participantId" TEXT NOT NULL,
    "questionKey" TEXT NOT NULL,
    "kind" "AnswerKind" NOT NULL,
    "value" JSONB NOT NULL,
    "sensitive" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Answer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PairReport" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "participantAId" TEXT NOT NULL,
    "participantBId" TEXT NOT NULL,
    "guide" JSONB,
    "model" TEXT,
    "status" "GuideStatus" NOT NULL DEFAULT 'PENDING',
    "generatedAt" TIMESTAMP(3),

    CONSTRAINT "PairReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_supabaseId_key" ON "User"("supabaseId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "AlignmentSession_inviteCode_key" ON "AlignmentSession"("inviteCode");

-- CreateIndex
CREATE UNIQUE INDEX "AlignmentSession_stripeCheckoutSessionId_key" ON "AlignmentSession"("stripeCheckoutSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "Participant_sessionId_userId_key" ON "Participant"("sessionId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "Answer_participantId_questionKey_key" ON "Answer"("participantId", "questionKey");

-- CreateIndex
CREATE UNIQUE INDEX "PairReport_sessionId_participantAId_participantBId_key" ON "PairReport"("sessionId", "participantAId", "participantBId");

-- AddForeignKey
ALTER TABLE "AlignmentSession" ADD CONSTRAINT "AlignmentSession_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Participant" ADD CONSTRAINT "Participant_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "AlignmentSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Participant" ADD CONSTRAINT "Participant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Answer" ADD CONSTRAINT "Answer_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PairReport" ADD CONSTRAINT "PairReport_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "AlignmentSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
