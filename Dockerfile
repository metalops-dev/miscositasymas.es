# CI builds Next.js before Docker assembles the standalone runtime.
FROM node:24-bookworm-slim AS artifacts
WORKDIR /app
COPY .next/standalone ./
COPY .next/static ./.next/static
COPY public ./public

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
COPY --from=artifacts --chown=1000:1000 /app ./
USER 1000:1000
EXPOSE 3000
CMD ["node", "server.js"]
