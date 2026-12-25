import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller.js';
import { CostsController } from './costs/costs.controller.js';
import { CostsService } from './costs/costs.service.js';
import { PrismaService } from './prisma.service.js';
import { ClerkAuthGuard } from './security/clerk-auth.guard.js';

@Module({ controllers: [HealthController, CostsController], providers: [PrismaService, CostsService, ClerkAuthGuard] })
export class AppModule {}
