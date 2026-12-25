import { Controller, Get, NotFoundException, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { ClerkAuthGuard } from '../security/clerk-auth.guard.js';
import { CostsService } from './costs.service.js';
import { PrismaService } from '../prisma.service.js';

@ApiTags('Costs') @ApiBearerAuth() @Controller('costs')
export class CostsController {
  constructor(private readonly costs: CostsService, private readonly prisma: PrismaService) {}
  @Get('summary') @UseGuards(ClerkAuthGuard) async summary(@Req() request: Request & { authClaims?: Record<string, unknown> }) {
    const claims = request.authClaims;
    const clerkId = String(claims?.sub || '');
    if (!clerkId) throw new UnauthorizedException('Verified user identity is missing');
    const orgId = typeof claims?.org_id === 'string' ? claims.org_id : null;
    const workspace = await this.prisma.workspace.findFirst({
      where: {
        ...(orgId ? { clerkOrgId: orgId } : { clerkOrgId: null }),
        members: { some: { user: { clerkId } } },
      },
      select: { id: true },
    });
    if (!workspace) throw new NotFoundException('No authorized workspace membership is provisioned for this Clerk identity');
    return this.costs.summary(workspace.id);
  }
}
