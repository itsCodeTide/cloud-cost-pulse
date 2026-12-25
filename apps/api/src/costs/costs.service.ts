import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';

@Injectable()
export class CostsService {
  constructor(private readonly prisma: PrismaService) {}
  async summary(workspaceId: string) {
    const rows = await this.prisma.costRecord.groupBy({ by: ['billingCurrency'], where: { workspaceId }, _sum: { billedCost: true, effectiveCost: true }, _count: { _all: true } });
    return { workspaceId, records: rows.map(row => ({ currency: row.billingCurrency, billedCost: row._sum.billedCost?.toString() ?? '0', effectiveCost: row._sum.effectiveCost?.toString() ?? '0', count: row._count._all })) };
  }
}
