FROM postgres:18-alpine

# Track packages from the same Alpine release as the PostgreSQL client image.
# hadolint ignore=DL3018
RUN apk add --no-cache bash flock restic tzdata
ENV TZ=Europe/Madrid
COPY scripts/site-backup/backup.sh /usr/local/bin/miscositasymas-backup
COPY scripts/site-backup/crontab /etc/crontabs/root
RUN chmod 755 /usr/local/bin/miscositasymas-backup
ENTRYPOINT ["crond", "-f", "-l", "8"]
