# TestMaker

App personal para preparar certificaciones (AZ-900, MD-102, AWS…): cargas preguntas, practicas por tópico y la app guarda tus resultados para luego repasar lo más débil. El plan completo está en [PLAN.md](PLAN.md).

**Estado:** fases 0 y 1 listas (estructura dockerizada + núcleo con modo práctica).

## Requisitos

- Windows con **Docker Desktop** (backend WSL2).

## Levantar la app

```powershell
cd C:\testmaker
docker compose up -d --build
```

- App: <http://localhost:8080>
- API y documentación interactiva: <http://localhost:8000/docs>

La primera vez se crea la base de datos y se precarga **AZ-900** con su temario oficial (dominios y áreas con sus pesos).
Los puertos solo escuchan en `127.0.0.1`, así que la app no queda expuesta en la red.

Comandos útiles:

```powershell
docker compose logs -f api      # ver logs del backend
docker compose down             # detener (los datos se conservan)
docker compose up -d --build    # actualizar después de cambios en el código
.\scripts\backup.ps1            # respaldar la base en .\backups\
```

> ⚠️ `docker compose down -v` **borra el volumen con todos tus datos**. Respalda antes.

## Primer uso

1. Entra a **AZ-900 → Importar** y sube `ejemplos\az900-muestra.md` (12 preguntas de prueba).
2. Revisa la previsualización: cada pregunta muestra su tópico detectado, errores y duplicados. Guarda.
3. Ve a **Estudiar**, elige tópicos y cantidad, y pulsa **Empezar**.
   - Atajos: `A`–`J` o `1`–`9` para elegir, `Enter` para responder y avanzar.
   - 🚩 marca la pregunta para repasarla; 📝 le agrega una nota.
   - "No estoy seguro": el acierto cuenta en el puntaje, pero la pregunta no sube en la repetición espaciada.
   - Puedes pausar y continuar después desde **Estudiar** o **Historial**.

## Formatos de importación (fase 1)

Descarga las plantillas desde la pestaña **Importar** o mira `backend/app/template_files/`.

| Formato | Resumen |
|---|---|
| **Markdown / TXT** | Cada pregunta empieza con `## `; alternativas `- [ ]` / `- [x]`; claves `Tema:`, `Tipo:`, `Explicación:`, `Referencia:` |
| **CSV** | Columnas `tema;tipo;enunciado;a;b;c;d;correcta;explicacion` (`,` o `;`, UTF-8 o ANSI de Excel). `correcta` = `B` o `A,C`; para V/F, `V` o `F` |
| **JSON** | `{"questions": [{"topic", "type", "stem", "options": [{"text", "correct"}], "explanation"}]}` |

`Tema` se compara con los tópicos del examen sin importar mayúsculas ni tildes. Word y PDF llegan en la fase 2.

## Desarrollo sin Docker (opcional)

```powershell
# Backend
cd backend
python -m venv .venv; .\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
alembic upgrade head; python -m app.seed
uvicorn app.main:app --reload            # http://localhost:8000
pytest                                    # tests

# Frontend (otra terminal)
cd frontend
npm install
npm run dev                               # http://localhost:5173
```

Si cambias `backend/app/models.py`, genera una migración:
`alembic revision --autogenerate -m "descripcion"`.

## Estructura

```
backend/   FastAPI + SQLAlchemy + Alembic (API, importadores, cuestionarios, Leitner)
frontend/  React + Vite + TypeScript (servido por nginx, que también hace de proxy a /api)
ejemplos/  Preguntas de prueba
scripts/   Respaldo
```
