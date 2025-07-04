# Use an official Node.js runtime as a parent image
FROM node:23-alpine

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json first to leverage Docker's layer caching
COPY package*.json ./

# Install app dependencies
RUN npm install

# Bundle app source
COPY . .

# Your app binds to port 8080, so you need to expose it
EXPOSE 8080

# Define the command to run your app
# CMD node ./src/utils/seed.ts && npm run dev
CMD ["sh", "-c", "npx tsx src/utils/seed.ts && npm run dev"]