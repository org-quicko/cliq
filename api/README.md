# Cliq API 🚀

This package contains the backend API for the Cliq platform, providing all core business logic, authentication, and data management for affiliate and promoter operations. The API is built with scalability, security, and extensibility in mind.


## Tech Stack 🛠️

- **Framework:** NestJS 12 (Node.js)
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** TypeORM 1.x
- **API Documentation:** OpenAPI annotations (`@nestjs/swagger`)
- **Authentication:** JWT and API keys, role-based access control (CASL)
- **Queue & Jobs:** BullMQ (Redis-backed)
- **Validation:** class-validator, class-transformer
- **Containerization:** Docker
- **Testing:** Vitest, Supertest, Testcontainers
- **Linting & Formatting:** oxlint (type-aware), oxfmt


## Project Structure 📁

```text
api/
├── src/                # Controllers, services, modules, entities, guards, etc.
├── db/                 # TypeORM data source, migrations and seed script
├── common/             # Excel workbooks
├── test/               # Integration and end-to-end tests
├── scripts/            # Docker entrypoint (runs migrations)
├── openapi-lock.json
├── package.json
├── nest-cli.json
└── README.md
```


## Getting Started 🏁

### Prerequisites

- Node.js 22.13+
- npm
- PostgreSQL
- Redis (for queues and background jobs)
- Docker (the integration and e2e tests start throwaway Postgres and Redis containers)

### Setup & Development

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create a `.env` file with at least:

   ```sh
   DB_URL=postgres://user:password@localhost:5432/cliq
   JWT_SECRET=a-long-random-secret
   JWT_EXPIRES_IN=30d
   REDIS_HOST=localhost
   REDIS_PORT=6379
   ```

   See [environment variables](../docs/configuration/environment-variables.mdx) for the rest.

3. Run database migrations:

   ```sh
   npm run db:migration-run
   ```

4. Optionally load demo data. This creates a sample program and, if no super admin exists, the account `admin@cliq.com` / `adminadmin`. Use it only for local development.

   ```sh
   npm run db:seed
   ```

5. Start the development server:

   ```sh
   npm run start:dev
   ```

   When `NODE_ENV` is not `production`, the app also synchronizes the schema with the entities at startup.


## Testing 🧪

| Command | What it runs |
| --- | --- |
| `npm test` | Unit tests (`src/**/*.spec.ts`) |
| `npm run test:integration` | Integration tests (`test/integration`): services against a real database |
| `npm run test:e2e` | End-to-end tests (`test/e2e`): the full HTTP API via Supertest |
| `npm run test:all` | All three, in that order |
| `npm run test:cov` | Unit tests with coverage |

The integration and e2e suites need Docker. Each run starts one `postgres:18` and one `redis:7` container with [Testcontainers](https://testcontainers.com/), applies the real migrations, and boots the app exactly as `main.ts` does (see `src/app.setup.ts`). Most tests run inside a transaction that is rolled back afterwards (`test/support/transaction.ts`), so they don't leak data into each other. Shared helpers live in `test/support/`.


## Linting & Formatting 🧹

```sh
npm run lint          # oxlint with type-aware rules, applies safe fixes
npm run format        # oxfmt over src/ and test/
npm run format:check  # report unformatted files without writing
```

## Contributing 🤝

Contributions are welcome! Please open issues or submit pull requests for improvements and bug fixes.