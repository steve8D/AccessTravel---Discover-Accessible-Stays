# Purpose: Run Playwright tests

# Use the official image from Microsoft. It has all browser dependencies.
FROM mcr.microsoft.com/playwright:v1.53.0-jammy

# Set the working directory
WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install all dependencies, including "devDependencies" like Playwright
RUN npm install

# Copy your application and test code
COPY . .

# The default command to run when the container starts
CMD ["npm", "run", "test:headless"]
