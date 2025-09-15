
FROM node:22-alpine AS base
WORKDIR /app


FROM base AS dependencies
COPY package*.json ./

RUN npm ci --only=production


FROM base AS production
ENV NODE_ENV=production

COPY --from=dependencies /app/node_modules ./node_modules

COPY . .

# Expose the port your app runs on
EXPOSE 5001


CMD ["node", "index.js"]  
