export default {
  "**/*.{js,jsx,ts,tsx,html}": [
    "npx prettier --write",
    "npx eslint --fix --max-warnings=0",
  ],
  "back-end/**/*.{js,jsx,ts,tsx}": [() => "tsc --noEmit -p tsconfig.node.json"],
  "front-end/src/**/*.{js,jsx,ts,tsx}": [
    () => "tsc --noEmit -p tsconfig.app.json",
  ],
};
