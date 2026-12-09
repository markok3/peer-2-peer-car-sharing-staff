# The staff console as a container image, for Kubernetes (chart charts/staff in the peer-2-peer-car-sharing-gitops repo).
#   docker build -t carsharing/staff .
# Every API call runs on this server, so nothing about the cluster is built in: where it reaches the API and Keycloak,
# its public address and the client secret come from the environment at run time (see .env.example).
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_OUTPUT=standalone \
    NEXT_TELEMETRY_DISABLED=1
# The auth settings are checked when the build loads them; the real ones are given at run time, these placeholders
# exist only for this one command and never reach the image.
RUN KEYCLOAK_STAFF_CLIENT_SECRET=set-at-run-time AUTH_SECRET=set-at-run-time npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3001 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3001
CMD ["node", "server.js"]
