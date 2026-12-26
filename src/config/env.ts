import path from 'path';
import dotenv from 'dotenv';

// Import this module before anything that reads process.env (Prisma, JWT).
// Resolves to blp-be/.env from both src/config and dist/config.
dotenv.config({
	path: path.resolve(__dirname, '../../.env'),
	quiet: true,
});
