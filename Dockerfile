FROM python:3.12-slim

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    CIVISENSE_DATABASE_PATH=/app/data/civisense.sqlite3 \
    SECRET_KEY=altere-esta-chave-em-producao

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt \
    && useradd --create-home --uid 1001 civisense

COPY --chown=civisense:civisense . .
RUN mkdir -p /app/data && chown -R civisense:civisense /app/data

USER civisense
EXPOSE 5000
VOLUME ["/app/data"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:5000/api/health', timeout=3)"
CMD ["sh", "-c", "python seed.py && waitress-serve --host=0.0.0.0 --port=5000 run:app"]
