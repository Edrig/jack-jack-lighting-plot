# Stockage régie (soirées chiffrées + fiches des groupes) — image minimale, sans dépendance
FROM python:3.12-alpine
RUN adduser -D -H -u 10001 regie && mkdir -p /data && chown regie /data
COPY regie_store.py /app/regie_store.py
USER regie
ENV DATA_DIR=/data PORT=8787 LISTEN_ALL=1 PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
EXPOSE 8787
VOLUME /data
HEALTHCHECK --interval=60s --timeout=5s CMD wget -qO- http://127.0.0.1:8787/ping || exit 1
CMD ["python3", "/app/regie_store.py"]
