# The standalone Next.js build is produced by CI before the image is built.
FROM node:24-bookworm-slim

WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --chown=node:node .next/standalone ./
COPY --chown=node:node .next/static ./.next/static
COPY --chown=node:node public ./public

USER 1000:1000
EXPOSE 3000
CMD ["node", "server.js"]
