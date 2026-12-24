# Cliq 🚀

Cliq is a self-hosted affiliate software solution designed for startups. It enables organizations to manage, track, and optimize their affiliate and promoter programs with ease. The platform provides a REST API, an admin portal, a promoter portal, and is built with scalability and maintainability in mind.

**Documentation:** https://org-quicko-cliq.mintlify.site/


## Table of Contents 📚

- [Cliq 🚀](#cliq-)
  - [Table of Contents 📚](#table-of-contents-)
  - [Features ✨](#features-)
  - [Tech Stack 🛠️](#tech-stack-️)
    - [Backend (API) ⚙️](#backend-api-️)
    - [Frontend (Admin and Promoter Portals) 💻](#frontend-admin-and-promoter-portals-)
    - [Common 🌐](#common-)
  - [Project Structure 🗂️](#project-structure-️)
  - [Resources 📦](#resources-)
  - [Getting Started 🏁](#getting-started-)
    - [Prerequisites 📦](#prerequisites-)
    - [Backend (API) ⚙️](#backend-api-️-1)
    - [Frontend (Admin and Promoter Portals) 💻](#frontend-admin-and-promoter-portals--1)
    - [Docker 🐳](#docker-)
  - [Contributing 🤝](#contributing-)
  - [Licence](#licence)
  - [Authors](#authors)


## Features ✨

- Affiliate and promoter management
- Referral tracking and commission calculation
- Detailed reporting and analytics
- Secure authentication and authorization
- Admin portal for programs, promoters, circles, commission functions, team, API keys and webhooks
- Promoter portal for links, referrals and reports
- REST API and webhooks for integrations


## Tech Stack 🛠️

### Backend (API) ⚙️
- **Framework:** [NestJS](https://nestjs.com/) (Node.js)
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** TypeORM
- **Queue:** BullMQ on Redis
- **Authentication:** JWT and API keys, role-based access control

### Frontend (Admin and Promoter Portals) 💻
- **Framework:** [Angular](https://angular.dev/) 21
- **Language:** TypeScript
- **UI Library:** Angular Material
- **Styling:** Tailwind CSS, SCSS (custom themes and overrides)
- **State Management:** NgRx, Angular Signals, RxJS
- **Build Tooling:** Angular CLI

### Common 🌐
- **Monorepo Management:** Custom folder structure
- **Containerization:** Docker, Docker Compose
- **Linting & Formatting (API):** oxlint, oxfmt
- **Testing:** Vitest (API), Playwright (end to end)


## Project Structure 🗂️

```text
.
├── api/                # NestJS backend API
├── frontend/
│   └── projects/
│       ├── admin-portal/             # Angular app served at /admin
│       ├── promoter-portal/          # Angular app served at /
│       └── org-quicko-cliq-ngx-core/ # Shared Angular library
├── lib/                # core, client and sheet-core npm packages
├── e2e/                # Playwright tests
├── docs/               # Documentation site
├── resources/          # OpenAPI specification, Postman collections and test cases
├── docker-compose.yml
├── Dockerfile
└── README.md
```


## Resources 📦

The OpenAPI specification is in `docs/openapi.json`. The documentation site makes the API reference from it.

The `resources/json/` directory contains Postman collections with their test case data.


## Getting Started 🏁

### Prerequisites 📦

- Node.js 22.13+
- npm
- PostgreSQL
- Redis
- Docker (for containerized deployment and the API integration and e2e tests)

### Backend (API) ⚙️

1. Navigate to the `api/` directory.
2. Create a `.env` file. Set at least `DB_URL`, `JWT_SECRET` and `JWT_EXPIRES_IN`, plus `REDIS_HOST` and `REDIS_PORT` if Redis is not on `localhost:6379`. See [environment variables](docs/configuration/environment-variables.mdx).
3. Install dependencies:
    ```sh
    npm install
    ```
4. Run the database migrations:
    ```sh
    npm run db:migration-run
    ```
5. Run the development server (port 3000 by default):
    ```sh
    npm run start:dev
    ```

### Frontend (Admin and Promoter Portals) 💻

In development the portals call the API at `http://localhost:3000/api`.

1. Navigate to `frontend/`.
2. Install dependencies:
    ```sh
    npm install --legacy-peer-deps
    ```
3. Build the shared library:
    ```sh
    npm run build:org-quicko-cliq-ngx-core
    ```
4. Run a portal:
    ```sh
    npm run start:admin-portal      # http://localhost:4201/admin/
    npm run start:promoter-portal   # http://localhost:4200/PROGRAM_ID/login
    ```

### Docker 🐳

To run the whole stack with the published image, copy `.env.example` to `.env`, set `JWT_SECRET` and `JWT_EXPIRES_IN`, then run:

```sh
docker compose up -d
```

The app is served at `http://localhost:3001`. To run your local code instead, build the image under the same name first:

```sh
docker build -t labsatquicko/cliq:latest .
docker compose up -d
```


## Contributing 🤝

Contributions are welcome! Please open issues or submit pull requests for improvements and bug fixes.

## Licence

AGPL-3.0-or-later. See [LICENSE](LICENSE).

## Authors
- [Quicko Engineering](mailto:developer@quicko.org.in)
- See individual `package.json` files for contributors.
