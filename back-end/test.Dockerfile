# Use an official Node.js runtime as a parent image
FROM node:23-alpine

# Set the working directory in the container
WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install app dependencies
RUN npm install

# Bundle app and test code
COPY . .

# Define the command to test
CMD ["npm", "run", "test"]
