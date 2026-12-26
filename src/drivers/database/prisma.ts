import '../../config/env';
import {PrismaMariaDb} from '@prisma/adapter-mariadb';
import {PrismaClient} from '../../generated/prisma/client';

export * from '../../generated/prisma/client';

// DATABASE_URL uses the mysql:// scheme (required by the Prisma CLI), while the
// mariadb driver only accepts mariadb:// URLs, so pass the parts as pool settings.
function poolConfigFromUrl(rawUrl: string) {
	const url = new URL(rawUrl);

	return {
		host: url.hostname,
		port: Number(url.port || 3306),
		user: decodeURIComponent(url.username),
		password: decodeURIComponent(url.password),
		database: url.pathname.replace(/^\//, ''),
		connectionLimit: Number(process.env.DATABASE_CONNECTION_LIMIT || 5),
	};
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
	throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
}

export const prisma = new PrismaClient({
	adapter: new PrismaMariaDb(poolConfigFromUrl(databaseUrl)),
});
