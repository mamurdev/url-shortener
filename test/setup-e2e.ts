import { assertTestDatabase } from './test-database.js';

// Vitest runs this before it loads a test file, so before anything connects.
assertTestDatabase(process.env.MONGODB_URI);
