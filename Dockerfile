# CI builds Next.js before Docker assembles the standalone runtime.
FROM node:24-bookworm-slim AS artifacts
WORKDIR /app
COPY .next/standalone ./
COPY .next/static ./.next/static
COPY public ./public

FROM gcr.io/distroless/nodejs24-debian12:nonroot
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
COPY --from=artifacts --chown=65532:65532 /app ./
USER 65532:65532
EXPOSE 3000
CMD ["server.js"]
