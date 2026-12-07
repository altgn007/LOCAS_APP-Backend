import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Every route requires a valid access token by default (see JwtAuthGuard).
 * Mark the few routes that must work without one, such as login, with @Public().
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
