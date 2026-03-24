# Image upload


## Project setup

### Environment Setup
1. Create a `.env` file in the root directory for development.
2. Create a `.env.test` file for the testing environment.
```bash
$ docker-compose up
```

## Running the Project

### Using Docker (Recommended)
This starts the application and the database in synchronized containers.
```bash
$ docker-compose up --build
```

### Running Locally
Install dependencies:

```bash
$ npm install

$ npm run start:dev
```

### Database migrations
Runs all pending migrations against the database.
```bash
$ npm run migration:run
```



## Run tests
### E2E Tests (Full Docker Suite)
This command orchestrates a complete test lifecycle in an isolated environment:
Spins up a dedicated test database container.
Starts the app-test container using settings from .env.test.
Automatically runs migrations on the test database.
Executes both Unit and E2E tests.

```bash
    $ npm run docker:test
```
Shuts down and wipes the test containers and volumes automatically.

$ npm run docker:test



```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e
```
