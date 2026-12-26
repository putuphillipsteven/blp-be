import 'dotenv/config';
import path from 'node:path';
import {defineConfig, env} from 'prisma/config';

// Prisma 7 does not load .env by itself; dotenv/config above loads it for the CLI.
export default defineConfig({
	schema: path.join('src', 'prisma', 'schema.prisma'),
	migrations: {
		path: path.join('src', 'prisma', 'migrations'),
		seed: 'tsx src/prisma/seed.ts',
	},
	datasource: {
		url: env('DATABASE_URL'),
	},
});
