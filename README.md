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


## XSS Security Assessment

As part of Milestone 4, we conducted a security assessment to identify and mitigate potential Cross-Site Scripting vulnerabilities. 

### Text Inputs Tested
Checkout Page:
- Guest Details - like first name, last name, email and phone
- Payment information 
- Special Requests field

Review Modal:
- Review text 

Login/Sign Up Modal and Manage Account Page:
- First Name
- Last Name
- Phone


### XSS Payloads Used

<script>alert("XSS")</script>
<img src=x onerror=alert('XSS2')>
"><svg onload=alert(3)>

### Results
We did not see any alerts pop up as a result of XSS actions. Since React uses JSX rendering by defualt, it automatically espcapes HTML, which means anything that includes HTML formatting is simply displayed as plain text and not executed. However, it is possible that, in the future, the properties `innerHTML` or `dangerouslySetInnerHTML` might be used by a developer to render information, so it is a good idea to protect our database from XSS injections.

For example, on the Hotel Details Page, our static hotel descriptions contain HTML tags and we need to use `dangerouslySetInnerHTML` in order to render them with the correct formatting. Currently these descriptions come from a trusted source - our seed data - and are not editable by users. However, in the future, if we allow Hotels to upload their own descriptions, it will be critical to sanitize this input.

### Mitigation Efforts
We used the `xss` sanitization function from the [`xss` library](https://www.npmjs.com/package/xss). 

**Checkout Page** - the information submitted using the text inputs on the Checkout Page is not currently displayed anywhere on our frontend. We have impleneted some input validation with Yup and Formik to restrict the length and format of some inputs, however, that does not guarantee protection againt XSS. Since this information is being added to our database, we protect it from future risks by sanitizing particularly vulnerable fields like Guest Details, Payor Information and Special Requests in our backend using the `xss` library.

**Review Modal** - user submitted reviews are currently rendered safely in the frontend using React’s built-in HTML escaping, we sanitize the reviewText field using the `xss` library when saving them. This prevents stored XSS in case the content is ever rendered as raw HTML in the future. 

**Login/Sign Up Modal and Manage Account Page**  -  the information provided by the user in the text inputs in these components is currently rendered safely in the frontend due to React's built-in HTML escaping, but we're also still sanitizing the inputs using the `xss` library before to prevent injecting them into our database in case of future upadtes. We're also validating the phone number and email on the frontend using Yup and Formik.