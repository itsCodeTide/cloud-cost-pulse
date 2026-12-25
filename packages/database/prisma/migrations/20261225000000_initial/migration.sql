-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "clerkId" TEXT NOT NULL,
    "email" TEXT,
    "name" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Workspace" (
    "id" UUID NOT NULL,
    "clerkOrgId" TEXT,
    "name" TEXT NOT NULL,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Workspace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkspaceMember" (
    "workspaceId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "role" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkspaceMember_pkey" PRIMARY KEY ("workspaceId","userId")
);

-- CreateTable
CREATE TABLE "CloudAccount" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "displayName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CloudAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CloudConnection" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "encryptedCredentials" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "lastValidatedAt" TIMESTAMP(3),
    "lastSyncedAt" TIMESTAMP(3),
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CloudConnection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IngestionJob" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'QUEUED',
    "fileName" TEXT,
    "recordsRead" INTEGER NOT NULL DEFAULT 0,
    "recordsImported" INTEGER NOT NULL DEFAULT 0,
    "duplicates" INTEGER NOT NULL DEFAULT 0,
    "rejected" INTEGER NOT NULL DEFAULT 0,
    "errorDetails" JSONB,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IngestionJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CostRecord" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "accountId" UUID,
    "provider" TEXT NOT NULL,
    "sourceRecordId" TEXT NOT NULL,
    "billingPeriodStart" DATE NOT NULL,
    "billingPeriodEnd" DATE NOT NULL,
    "chargePeriodStart" TIMESTAMP(3),
    "chargePeriodEnd" TIMESTAMP(3),
    "billingCurrency" CHAR(3) NOT NULL,
    "pricingCurrency" CHAR(3),
    "providerName" TEXT,
    "publisherName" TEXT,
    "serviceName" TEXT,
    "serviceCategory" TEXT,
    "serviceSubcategory" TEXT,
    "resourceId" TEXT,
    "resourceName" TEXT,
    "regionId" TEXT,
    "regionName" TEXT,
    "availabilityZone" TEXT,
    "consumedQuantity" DECIMAL(24,8),
    "consumedUnit" TEXT,
    "billedCost" DECIMAL(24,8) NOT NULL,
    "effectiveCost" DECIMAL(24,8),
    "listCost" DECIMAL(24,8),
    "convertedCost" DECIMAL(24,8),
    "convertedCurrency" CHAR(3),
    "exchangeRate" DECIMAL(24,12),
    "exchangeRateAt" TIMESTAMP(3),
    "chargeCategory" TEXT,
    "chargeClass" TEXT,
    "pricingCategory" TEXT,
    "tags" JSONB NOT NULL DEFAULT '{}',
    "subAccountId" TEXT,
    "subAccountName" TEXT,
    "invoiceId" TEXT,
    "sourceMetadata" JSONB NOT NULL DEFAULT '{}',
    "idempotencyKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CostRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CloudResource" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "accountId" UUID,
    "provider" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "resourceName" TEXT,
    "service" TEXT,
    "resourceType" TEXT,
    "region" TEXT,
    "availabilityZone" TEXT,
    "environment" TEXT,
    "owner" TEXT,
    "department" TEXT,
    "tags" JSONB NOT NULL DEFAULT '{}',
    "status" TEXT,
    "createdAtProvider" TIMESTAMP(3),
    "lastObservedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CloudResource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Budget" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "amount" DECIMAL(20,4) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "period" TEXT NOT NULL,
    "startsAt" DATE NOT NULL,
    "endsAt" DATE,
    "filters" JSONB NOT NULL DEFAULT '{}',
    "thresholds" JSONB NOT NULL DEFAULT '[50,80,90,100]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Budget_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "actorId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "details" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LegacyRecord" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "sourceCollection" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "migratedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LegacyRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_clerkId_key" ON "User"("clerkId");

-- CreateIndex
CREATE UNIQUE INDEX "Workspace_clerkOrgId_key" ON "Workspace"("clerkOrgId");

-- CreateIndex
CREATE INDEX "Workspace_createdAt_idx" ON "Workspace"("createdAt");

-- CreateIndex
CREATE INDEX "WorkspaceMember_userId_idx" ON "WorkspaceMember"("userId");

-- CreateIndex
CREATE INDEX "CloudAccount_workspaceId_provider_idx" ON "CloudAccount"("workspaceId", "provider");

-- CreateIndex
CREATE UNIQUE INDEX "CloudAccount_workspaceId_provider_externalId_key" ON "CloudAccount"("workspaceId", "provider", "externalId");

-- CreateIndex
CREATE INDEX "CloudConnection_workspaceId_provider_status_idx" ON "CloudConnection"("workspaceId", "provider", "status");

-- CreateIndex
CREATE INDEX "IngestionJob_workspaceId_createdAt_idx" ON "IngestionJob"("workspaceId", "createdAt");

-- CreateIndex
CREATE INDEX "IngestionJob_status_createdAt_idx" ON "IngestionJob"("status", "createdAt");

-- CreateIndex
CREATE INDEX "CostRecord_workspaceId_billingPeriodStart_billingPeriodEnd_idx" ON "CostRecord"("workspaceId", "billingPeriodStart", "billingPeriodEnd");

-- CreateIndex
CREATE INDEX "CostRecord_workspaceId_provider_serviceName_billingPeriodSt_idx" ON "CostRecord"("workspaceId", "provider", "serviceName", "billingPeriodStart");

-- CreateIndex
CREATE INDEX "CostRecord_workspaceId_accountId_resourceId_idx" ON "CostRecord"("workspaceId", "accountId", "resourceId");

-- CreateIndex
CREATE INDEX "CostRecord_workspaceId_regionName_idx" ON "CostRecord"("workspaceId", "regionName");

-- CreateIndex
CREATE UNIQUE INDEX "CostRecord_workspaceId_provider_idempotencyKey_key" ON "CostRecord"("workspaceId", "provider", "idempotencyKey");

-- CreateIndex
CREATE INDEX "CloudResource_workspaceId_service_region_idx" ON "CloudResource"("workspaceId", "service", "region");

-- CreateIndex
CREATE INDEX "CloudResource_workspaceId_lastObservedAt_idx" ON "CloudResource"("workspaceId", "lastObservedAt");

-- CreateIndex
CREATE UNIQUE INDEX "CloudResource_workspaceId_provider_resourceId_key" ON "CloudResource"("workspaceId", "provider", "resourceId");

-- CreateIndex
CREATE INDEX "Budget_workspaceId_startsAt_idx" ON "Budget"("workspaceId", "startsAt");

-- CreateIndex
CREATE INDEX "AuditLog_workspaceId_createdAt_idx" ON "AuditLog"("workspaceId", "createdAt");

-- CreateIndex
CREATE INDEX "LegacyRecord_workspaceId_sourceCollection_idx" ON "LegacyRecord"("workspaceId", "sourceCollection");

-- CreateIndex
CREATE UNIQUE INDEX "LegacyRecord_workspaceId_sourceCollection_sourceId_key" ON "LegacyRecord"("workspaceId", "sourceCollection", "sourceId");

-- AddForeignKey
ALTER TABLE "WorkspaceMember" ADD CONSTRAINT "WorkspaceMember_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkspaceMember" ADD CONSTRAINT "WorkspaceMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CloudAccount" ADD CONSTRAINT "CloudAccount_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CloudConnection" ADD CONSTRAINT "CloudConnection_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "CloudAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CostRecord" ADD CONSTRAINT "CostRecord_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CostRecord" ADD CONSTRAINT "CostRecord_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "CloudAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CloudResource" ADD CONSTRAINT "CloudResource_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "CloudAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Budget" ADD CONSTRAINT "Budget_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

