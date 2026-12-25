import { z } from 'zod';

export const ProviderSchema = z.enum(['aws', 'azure', 'gcp', 'demo', 'unknown']);
export type CloudProvider = z.infer<typeof ProviderSchema>;
export const WorkspaceRoleSchema = z.enum(['OWNER', 'ADMIN', 'FINOPS_ENGINEER', 'VIEWER']);
export type WorkspaceRole = z.infer<typeof WorkspaceRoleSchema>;

export const FocusCostRecordSchema = z.object({
  workspaceId: z.string().min(1), provider: ProviderSchema,
  billingPeriodStart: z.coerce.date(), billingPeriodEnd: z.coerce.date(),
  chargePeriodStart: z.coerce.date().optional(), chargePeriodEnd: z.coerce.date().optional(),
  billingCurrency: z.string().length(3), pricingCurrency: z.string().length(3).optional(),
  providerName: z.string().optional(), publisherName: z.string().optional(),
  serviceName: z.string().optional(), serviceCategory: z.string().optional(), serviceSubcategory: z.string().optional(),
  resourceId: z.string().optional(), resourceName: z.string().optional(), regionId: z.string().optional(), regionName: z.string().optional(),
  availabilityZone: z.string().optional(), consumedQuantity: z.string().optional(), consumedUnit: z.string().optional(),
  billedCost: z.string(), effectiveCost: z.string().optional(), listCost: z.string().optional(),
  chargeCategory: z.string().optional(), chargeClass: z.string().optional(), pricingCategory: z.string().optional(),
  tags: z.record(z.string(), z.string()).default({}), subAccountId: z.string().optional(), subAccountName: z.string().optional(),
  invoiceId: z.string().optional(), sourceRecordId: z.string(), sourceMetadata: z.record(z.string(), z.unknown()).default({}),
});
export type FocusCostRecord = z.infer<typeof FocusCostRecordSchema>;

export const DateRangeQuerySchema = z.object({ from: z.coerce.date(), to: z.coerce.date(), provider: ProviderSchema.optional() }).refine(v => v.from <= v.to, 'from must be before to');
