# Base image
FROM node:22-alpine AS base

# Set working directory to backend folder
WORKDIR /app

# Copy package.json and package-lock.json from backend
COPY apps/backend/package*.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy backend source code
COPY apps/backend/ ./

# Set environment to production
ENV NODE_ENV=production

# Expose backend port
EXPOSE 5001

# Start backend
CMD ["node", "index.js"]
