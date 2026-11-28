# Build estático com variáveis públicas do Vite passadas em tempo de build.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

ARG VITE_API_BASE_URL=https://api.exemplo.com/api/v1
ARG VITE_GOOGLE_CLIENT_ID=
ARG VITE_TILE_URL=
ARG VITE_ERROR_REPORT_URL=
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID \
    VITE_TILE_URL=$VITE_TILE_URL \
    VITE_ERROR_REPORT_URL=$VITE_ERROR_REPORT_URL
RUN npm run build

FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q -O- http://127.0.0.1/health.html >/dev/null || exit 1
