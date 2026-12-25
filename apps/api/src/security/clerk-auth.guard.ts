import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { Request } from 'express';

type AuthenticatedRequest = Request & { authClaims?: Record<string, unknown> };

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  private jwks?: ReturnType<typeof createRemoteJWKSet>;
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const jwksUrl = process.env.CLERK_JWKS_URL;
    if (!jwksUrl) throw new UnauthorizedException('Clerk JWKS is not configured');
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const match = /^Bearer\s+(.+)$/i.exec(request.headers.authorization || '');
    if (!match) throw new UnauthorizedException('Bearer token required');
    this.jwks ??= createRemoteJWKSet(new URL(jwksUrl));
    try {
      const { payload } = await jwtVerify(match[1]!, this.jwks, { issuer: process.env.CLERK_ISSUER });
      if (typeof payload.sub !== 'string') throw new Error('subject missing');
      request.authClaims = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired Clerk token');
    }
  }
}
