import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

/** What JwtAuthGuard attaches to the request after verifying the token. */
export interface AuthUser {
  id: number;
  username: string;
}

export type AuthenticatedRequest = Request & { user: AuthUser };

/**
 * Injects the signed-in user into a handler: `me(@CurrentUser() user: AuthUser)`.
 * The id always comes from the verified token, never from the request body,
 * so a client cannot act on behalf of someone else.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser =>
    ctx.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
