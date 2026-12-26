# blp-be

REST API for adna, a multi-tenant POS: Express 5 + TypeScript 6 (CommonJS output, `module: nodenext`) + Prisma 7 + MySQL.
Domain, the contract with the frontend, and the git workflow: see `../CLAUDE.md` (exists only in the local workspace).

## Architecture

Request flow, one file per resource per layer (`<resource>.<layer>.ts`, kebab-case):

```
src/drivers/routes/<x>.route.ts               → wiring + middleware + validation
  src/adapters/controllers/<x>.controller.ts    → read req, call interactor, send response
    src/use-cases/interactor/<x>.interactor.ts    → business logic
      src/adapters/repositories/<x>.repository.ts   → the only layer that touches Prisma
src/use-cases/interfaces/<x>.interface.ts     → args/return types, *UseCases and I*Controller interfaces
```

- Route files wire dependencies by hand: `new XRepository()` → `new XInteractor(repo)` → `new XController(interactor)`, with handlers as `controller.method.bind(controller)`.
- Route paths: `'/v1/<plural-kebab-resource>'`, always with a leading `/`. Register new routers in `src/router.ts`.
- Controllers send success through `ResponseHandler.generateResponse(res, status, data, pagination?)` and forward errors with `next(error)`; `ErrorHandler.generateResponse` in `src/index.ts` formats them.
- Protected routes: `AuthMiddleware.verifyToken` first (sets `req.user` = JWT payload `{ id, email, role_id }`), then `AuthMiddleware.isManager` or `isEmployeeOrManager`.
- Body validation: `validatorMiddleware([...express-validator chains])`, declared as an array in the route file.

## Prisma

- `prisma.config.ts` points the CLI at `src/prisma/schema.prisma`, `src/prisma/migrations/` and the seed (`tsx src/prisma/seed.ts`), and loads `.env` for the CLI.
- Prisma 7 generates the client into `src/generated/prisma/` (git-ignored; `npm install` runs `prisma generate`). Import the client and model types from `src/drivers/database/prisma.ts`, which exports one shared `prisma` instance on the MariaDB driver adapter; never `new PrismaClient()` elsewhere and never import from `@prisma/client`.
- Stay on Prisma 7.x: Prisma 8 supports MySQL only as Early Access (Prisma 7 is maintained until June 2028).
- Migrations live in `src/prisma/migrations/`, created with `migrate dev --name <snake_case>`. Existing migrations are append-only; every change is a new migration.
- Conventions: `snake_case` columns, `Pascal_Snake` models (`Product_Category`), soft delete via `deleted_at`.
- `src/prisma/seed.ts` upserts with fixed ids; Role ids (1 Manager, 2 Employee, 3 Customer) are referenced directly by `AuthMiddleware`.

## Env

- `src/config/env.ts` loads `.env` from the `blp-be/` root; import it first in any entry point (index, tests). Template: `.env.example`.
- Secrets live only in `.env` (git-ignored).

## Tests

- Jest + supertest, files in `src/test/*.test.ts`.
- Tests log in against a **real database** with `TEST_EMAIL`/`TEST_PASSWORD`, so the database must be migrated and seeded.
- Tests build their own Express app (not `src/index.ts`) and use `errorHandler` instead of `ErrorHandler.generateResponse`. When adding global middleware to `index.ts`, mirror it in the test setup.
