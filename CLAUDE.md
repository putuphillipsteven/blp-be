# blp-be

REST API for Birulangit Photography POS: Express 4 + TypeScript (CommonJS) + Prisma 5 + MySQL.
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

- The schema sits in a non-default location: `src/prisma/schema.prisma`. `package.json` (`prisma.schema`) points the CLI there; seed is `src/prisma/seed.ts`.
- Migrations live in `src/prisma/migrations/`, created with `migrate dev --name <snake_case>`. Existing migrations are append-only; every change is a new migration.
- Conventions: `snake_case` columns, `Pascal_Snake` models (`Product_Category`), soft delete via `deleted_at`.
- `src/prisma/seed.ts` upserts with fixed ids; Role ids (1 Manager, 2 Employee, 3 Customer) are referenced directly by `AuthMiddleware`.

## Env

- `src/index.ts` loads `.env` from the `blp-be/` root. Template: `.env.example`.
- Secrets live only in `.env` (git-ignored).

## Tests

- Jest + supertest, files in `src/test/*.test.ts`.
- Tests log in against a **real database** with `TEST_EMAIL`/`TEST_PASSWORD`, so the database must be migrated and seeded.
- Tests build their own Express app (not `src/index.ts`) and use `errorHandler` instead of `ErrorHandler.generateResponse`. When adding global middleware to `index.ts`, mirror it in the test setup.
