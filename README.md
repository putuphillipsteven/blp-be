# Birulangit Photography Back End Project

## Content List

1. [What is this?](#what-is-this)
1. [How to run?](#how-to-run-this-back-end)

### What is this?

This repository is for back end of Birulangit Photography Project. What are Birulangit Photography? It's a Photo Studio located at Jambi.

What is the project? The project is gonna be containing a Point of Sales(its a must). Then, the transaction will be connected to status of the photo's session, is it booked, finished, on process editing, etc.

Not only that, user that have a request, like, which photo that gonna be editted or printed, the transaction will have that details.

## How to run this back end?

### 1. Install dependencies

```bash
npm install
```

### 2. Set development environment

Copy `.env.example` to a new file `.env` and fill in the values. `.env` is ignored by git, keep every secret there.

Generate the JWT secret key (run it on `Git Bash`) and paste it to `JWT_SECRET_KEY`:

```bash
openssl rand -hex 32
```

### 3. Migrate and seed the database

The Prisma schema lives in `src/prisma/schema.prisma`; `package.json` points Prisma there, so the commands need no `--schema` flag.

```bash
npx prisma migrate dev   # apply migrations
npx prisma db seed       # roles, genders, status, sample users & products
```

### 4. Run

```bash
npm run dev
```
