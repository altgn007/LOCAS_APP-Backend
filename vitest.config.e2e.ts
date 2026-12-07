import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    setupFiles: ['./test/setup-e2e.ts'],
    // The files share one database and each one empties it first.
    fileParallelism: false,
    // bcrypt with 12 rounds takes ~250 ms per register/login.
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
