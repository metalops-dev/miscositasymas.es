FROM node:26.15.1-bookworm-slim AS build
WORKDIR /app
RUN npm install -g pnpm@12.0.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN NEXT_TELEMETRY_DISABLED=1 PAYLOAD_SECRET=build-only-placeholder pnpm build

FROM node:26.15.1-bookworm-slim AS dependencies
WORKDIR /app
RUN npm install -g pnpm@12.0.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

FROM node:26.15.1-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
COPY --from=build --chown=1000:1000 /app/.next/standalone ./
COPY --from=build --chown=1000:1000 /app/.next/static ./.next/static
COPY --from=build --chown=1000:1000 /app/public ./public
COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY src ./src
COPY next.config.ts redirects.ts tsconfig.json ./
USER 1000:1000
EXPOSE 3000
CMD ["node", "server.js"]
