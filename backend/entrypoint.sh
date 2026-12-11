#!/bin/sh
set -e
# Aplica las migraciones pendientes y carga AZ-900 si la base está vacía.
alembic upgrade head
if [ "${SEED_ON_START:-1}" = "1" ]; then
  python -m app.seed
fi
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
