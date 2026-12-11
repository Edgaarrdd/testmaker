# Copia la base de datos desde el volumen de Docker a .\backups\
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$dest = Join-Path $root "backups"
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
docker compose -f (Join-Path $root "docker-compose.yml") exec -T api `
  python -c "import sqlite3; s=sqlite3.connect('/data/testmaker.db'); d=sqlite3.connect('/data/backup.db'); s.backup(d); d.close()"
docker compose -f (Join-Path $root "docker-compose.yml") cp api:/data/backup.db (Join-Path $dest "testmaker-$stamp.db")
Write-Host "Respaldo guardado en backups\testmaker-$stamp.db"
