import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // These win over .env, so tests never use the hand-used database.
    env: {
      MONGODB_URI:
        process.env.TEST_MONGODB_URI ??
        'mongodb://127.0.0.1:27017/url-shortener-test',
      BASE_URL: 'http://localhost:3000',
    },
    setupFiles: ['./test/setup-e2e.ts'],
    // The files share one database and empty it, so run them one at a time.
    fileParallelism: false,
  },
});
