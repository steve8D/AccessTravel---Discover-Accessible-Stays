# AccessTravel: Accessible Accommodation Platform

An accommodation booking platform for people with disabilities.

## Meet the Team: A11y Devs

James Donham, Danny Ngo, Vedika Seth, Ariel Raudsepp

## Docker Compose

`docker compose up --build`

### Dockerized Tests 
1. Frontend tests in watch mode:
   `docker compose --file docker-compose.test.yml run client-tests`
2. Backend tests in watch mode:
   `docker compose --file docker-compose.test.yml run server-tests`
3. If you are having issues, try running:
   `docker system prune --all`
   to remove all unused images
3. Clean up orphan containers periodically with:
   `docker compose down --remove-orphans`
   
## Developer Notes

### MongoDB

1. To just run mongodb service
   `docker compose up -d mongodb`
2. then run the seed script from the root directory
   `./scripts/seed_db.sh` on Linux/Unix machine or `./scripts/seed_db.ps1` on Windows machine
3. Download **MongoDB Compass** to see the hotel data populated by the script, set connection URI to `localhost:27017`

### Setting Up Vitest/Playwright

1. [Playwright](playwright.dev) needs Chromium to run tests, so run `npx playwright install` to install it.

2. Run tests with:
   `npm run test`
   or to run them _without_ the UI:
   `npm run test:headless`

   to run frontend tests only:
   `npm run test:frontend`
   to run backend tests only:
   `npm run test:backend`

### 🐶 Husky: Git Hooks Made Easy

This project utilizes [Husky](https://typicode.github.io/husky/) to manage Git hooks. Git hooks are scripts that Git executes before or after events like `commit`, `push`, and `receive`. Husky makes it easy to set up and manage these hooks, ensuring consistent code quality and development practices across all contributors. Husky allows us to run scripts (like linters, formatters, or test runners) automatically before a commit is finalized or before code is pushed to the remote repository.
