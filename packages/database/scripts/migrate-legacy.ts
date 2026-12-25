import { createHash } from 'node:crypto';
import { Pool } from 'pg';
import { PrismaClient } from '../generated/client/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

const sourceUrl = process.env.LEGACY_DATABASE_URL;
const targetUrl = process.env.DATABASE_URL;
if (!sourceUrl || !targetUrl) throw new Error('Set LEGACY_DATABASE_URL (existing Supabase/Postgres) and DATABASE_URL (new Postgres).');
const source = new Pool({ connectionString: sourceUrl });
const prisma = new PrismaClient({ adapter: new PrismaPg(targetUrl) });
const uuid = (key: string) => {
  const hex = createHash('sha256').update(`cloud-cost-pulse:${key}`).digest('hex').slice(0, 32).split('');
  hex[12] = '5'; hex[16] = ((parseInt(hex[16]!, 16) & 3) | 8).toString(16);
  return `${hex.slice(0, 8).join('')}-${hex.slice(8, 12).join('')}-${hex.slice(12, 16).join('')}-${hex.slice(16, 20).join('')}-${hex.slice(20).join('')}`;
};
const get = (row: any, ...keys: string[]) => keys.map(key => row?.[key]).find(value => value !== undefined && value !== null);
const currencyByTenant = new Map<string, string>();
function monthRange(value: unknown) {
  const text = String(value ?? '');
  const date = new Date(`${text} 1 UTC`);
  if (!Number.isFinite(date.getTime())) return null;
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const end = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0));
  return { start, end };
}

async function main() {
  const legacy = await source.query<{ collection: string; doc_id: string; data: Record<string, any> }>(
    'SELECT collection, doc_id, data FROM public.app_data ORDER BY collection, doc_id',
  );
  const docs = legacy.rows;
  const tenantIds = new Set<string>();
  for (const doc of docs) {
    const tenant = String(get(doc.data, 'tenantId', 'tenant_id') || (doc.collection === 'tenants' ? get(doc.data, 'id') : '') || '');
    tenantIds.add(tenant || 'legacy_unscoped');
    if (doc.collection === 'settings' && tenant) currencyByTenant.set(tenant, String(doc.data.currency || 'USD').toUpperCase());
  }

  await prisma.$transaction(async tx => {
    for (const tenantId of tenantIds) {
      const workspaceDoc = docs.find(doc => doc.collection === 'tenants' && String(get(doc.data, 'id') ?? doc.doc_id) === tenantId);
      await tx.workspace.upsert({
        where: { id: uuid(`workspace:${tenantId}`) },
        create: { id: uuid(`workspace:${tenantId}`), clerkOrgId: tenantId.startsWith('org_') ? tenantId : null, name: String(workspaceDoc?.data?.name || 'Migrated workspace'), isDemo: tenantId === 'demo_tenant' },
        update: {},
      });
    }

    for (const doc of docs) {
      const data = doc.data || {};
      const tenantId = String(get(data, 'tenantId', 'tenant_id') || (doc.collection === 'tenants' ? get(data, 'id') : '') || 'legacy_unscoped');
      if (!tenantIds.has(tenantId)) continue;
      const workspaceId = uuid(`workspace:${tenantId}`);
      const sourceId = String(get(data, '_id', 'id') ?? doc.doc_id);
      await tx.legacyRecord.upsert({
        where: { workspaceId_sourceCollection_sourceId: { workspaceId, sourceCollection: doc.collection, sourceId } },
        create: { workspaceId, sourceCollection: doc.collection, sourceId, payload: data },
        update: {},
      });

      if (doc.collection === 'users') {
        const clerkId = String(get(data, 'id') ?? sourceId);
        const userId = uuid(`user:${clerkId}`);
        await tx.user.upsert({ where: { clerkId }, create: { id: userId, clerkId, email: data.email ?? null, name: data.full_name ?? null }, update: {} });
        const legacyRole = String(data.role || '').toLowerCase();
        const role = legacyRole.includes('owner') ? 'OWNER' : legacyRole.includes('admin') ? 'ADMIN' : legacyRole.includes('finops') ? 'FINOPS_ENGINEER' : 'VIEWER';
        await tx.workspaceMember.upsert({ where: { workspaceId_userId: { workspaceId, userId } }, create: { workspaceId, userId, role }, update: {} });
      } else if (doc.collection === 'resources') {
        const resourceId = String(get(data, 'azure_resource_id', 'resource_id', 'id') ?? sourceId);
        const provider = String(data.provider || (data.azure_resource_id ? 'azure' : 'unknown')).toLowerCase();
        await tx.cloudResource.upsert({
          where: { workspaceId_provider_resourceId: { workspaceId, provider, resourceId } },
          create: { workspaceId, provider, resourceId, resourceName: data.resource_name ?? null, service: data.service_type ?? null, resourceType: data.service_type ?? null, region: data.region ?? null, environment: data.environment ?? null, owner: data.owner ?? null, department: data.department ?? null, tags: data.tags ?? {}, status: data.status ?? null },
          update: {},
        });
      } else if (doc.collection === 'budgets') {
        const amount = get(data, 'amount', 'monthly_budget');
        if (amount !== undefined && Number.isFinite(Number(amount)) && Number(amount) >= 0) {
          await tx.budget.upsert({
            where: { id: uuid(`budget:${tenantId}:${sourceId}`) },
            create: { id: uuid(`budget:${tenantId}:${sourceId}`), workspaceId, name: String(data.name || 'Migrated budget'), amount: String(amount), currency: currencyByTenant.get(tenantId) || 'USD', period: String(data.period || 'Monthly').toUpperCase(), startsAt: new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)) },
            update: {},
          });
        }
      } else if (doc.collection === 'cost_data') {
        const period = monthRange(get(data, 'month'));
        const cost = get(data, 'cost', 'total_cost');
        if (period && cost !== undefined && Number.isFinite(Number(cost))) {
          const provider = String(data.source || data.provider || 'unknown').toLowerCase();
          const currencyValue = String(data.currency || currencyByTenant.get(tenantId) || 'USD').toUpperCase();
          const currency = /^[A-Z]{3}$/.test(currencyValue) ? currencyValue : 'USD';
          const idempotencyKey = `legacy:${doc.collection}:${sourceId}`;
          await tx.costRecord.upsert({
            where: { workspaceId_provider_idempotencyKey: { workspaceId, provider, idempotencyKey } },
            create: { workspaceId, provider, sourceRecordId: sourceId, billingPeriodStart: period.start, billingPeriodEnd: period.end, billingCurrency: currency, billedCost: String(cost), effectiveCost: String(cost), serviceName: data.service ?? data.service_type ?? null, regionName: data.region ?? null, idempotencyKey, sourceMetadata: data },
            update: {},
          });
        }
      } else if (doc.collection === 'audit_logs') {
        await tx.auditLog.upsert({
          where: { id: uuid(`audit:${tenantId}:${sourceId}`) },
          create: { id: uuid(`audit:${tenantId}:${sourceId}`), workspaceId, actorId: data.userId ?? null, action: String(data.action || 'legacy_import'), entityType: String(data.entity || 'legacy'), entityId: data.entity_id ?? null, details: { previous: data.prev_value ?? null, next: data.new_value ?? null, legacy: data } },
          update: {},
        });
      }
    }
  }, { timeout: 120_000 });

  const counts = await prisma.legacyRecord.groupBy({ by: ['sourceCollection'], _count: { _all: true } });
  const migrated = counts.reduce((sum, row) => sum + row._count._all, 0);
  if (migrated !== docs.length) throw new Error(`Migration reconciliation failed: source=${docs.length}, archived=${migrated}`);
  console.log(JSON.stringify({ sourceRows: docs.length, archivedRows: migrated, collections: counts }, null, 2));
}

main().finally(async () => { await prisma.$disconnect(); await source.end(); });
