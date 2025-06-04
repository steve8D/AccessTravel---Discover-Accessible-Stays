# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Docker instructions

1. Build the Docker image:
   `docker build -t team14 .`

2. Run the Docker container:
   `docker run -p 3000:3000 team14`

3. Open the app in your browser:
   http://localhost:3000

## 🐶 Husky: Git Hooks Made Easy

This project utilizes [Husky](https://typicode.github.io/husky/) to manage Git hooks. Git hooks are scripts that Git executes before or after events like `commit`, `push`, and `receive`. Husky makes it easy to set up and manage these hooks, ensuring consistent code quality and development practices across all contributors. Husky allows us to run scripts (like linters, formatters, or test runners) automatically before a commit is finalized or before code is pushed to the remote repository.
