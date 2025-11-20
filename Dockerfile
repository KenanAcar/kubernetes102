# Stage 1: Build the Angular application
FROM node:20-alpine AS build
WORKDIR /app
COPY daily-quotes/package*.json ./
RUN npm install
COPY daily-quotes/ .
RUN npx ng build

# Stage 2: Serve the application with Node.js
FROM node:20-alpine
WORKDIR /app
COPY daily-quotes/package*.json ./
RUN npm install --production
COPY --from=build /app/dist/daily-quotes/browser ./dist/daily-quotes/browser
COPY daily-quotes/server.js .
EXPOSE 80
CMD ["node", "server.js"]
