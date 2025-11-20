# Stage 1: Build the Angular application
FROM node:20-alpine AS build
WORKDIR /app
COPY daily-quotes/package*.json ./
RUN npm install
COPY daily-quotes/ .
RUN npx ng build

# Stage 2: Serve the application with Nginx
FROM nginx:alpine
COPY --from=build /app/dist/daily-quotes/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
