# Build from the repository root:  docker build -f deploy/Dockerfile -t m4u .
# Run:                             docker run --rm -p 8080:8080 m4u
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG PUBLIC_SITE_URL
ARG PUBLIC_WHATSAPP_NUMBER
ARG PUBLIC_LINKEDIN_URL
RUN npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
