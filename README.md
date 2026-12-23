# TestMaker

App personal para preparar certificaciones (AZ-900, MD-102, AWS…): cargas preguntas, practicas por tópico y la app guarda tus resultados para luego repasar lo más débil. El plan completo está en [PLAN.md](PLAN.md).

**Estado:** fases 0 y 1 listas, más el repaso adaptativo, el simulacro de examen y la vista de preparación (adelantados de las fases 3 y 4).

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

## Simulacro de examen

En **Estudiar → Simulacro de examen** eliges cantidad de preguntas y minutos (por defecto 37 y 45; puedes guardar otros valores en **Editar** del examen):

- Las preguntas salen de **todos los dominios, repartidas según su peso oficial** (p. ej. AZ-900: 27,5 % / 37,5 % / 32,5 %), aunque tu banco tenga más de un dominio que de otro.
- **Temporizador**: si se acaba el tiempo, el simulacro se entrega solo (también si cerraste la pestaña).
- **Sin feedback** hasta entregar. Puedes cambiar respuestas, saltar con el navegador de números y **marcar para revisar**.
- Al entregar: **puntaje estimado** sobre 1000 (proporcional; el examen real usa su propia escala), aprobado/no aprobado, resultado por dominio y repaso de errores y preguntas sin responder.
- **Puntaje parcial** como en Microsoft: en las preguntas de "elige N" cada alternativa correcta suma un punto (no se pueden marcar más de las pedidas) y en las **Sí/No**, cada afirmación. No hay castigo por adivinar: responde todas.
- Las respuestas alimentan el repaso adaptativo. Una pregunta marcada para revisar cuenta como "no estaba seguro".

## Registrar el resultado real del examen

En la página de cada examen, **🏁 Registrar resultado del examen** guarda el resultado de la certificación real (no de los simulacros): fecha, ✅ aprobado / ❌ no aprobado, puntaje oficial (opcional) y notas.

- **Aprobado:** el examen queda marcado con 🏆 en la lista y en su página.
- **No aprobado:** muestra desde qué fecha puedes reintentarlo según la política de Microsoft (24 horas tras el primer intento, 14 días entre los siguientes, máximo 5 intentos en 12 meses).
- Si te equivocas, en "Ver intentos registrados" puedes borrar un registro.

## Pestaña Preparación

- **Índice de preparación**: tu % de aciertos reciente por dominio, ponderado por el peso de cada dominio, expresado sobre 1000.
- **Por dominio**: últimas 50 respuestas, nivel 🔴 < 60 % · 🟡 60–79 % · 🟢 ≥ 80 % (con menos de 5 respuestas: "pocos datos") y cuántas preguntas del dominio ya viste.
- **Simulacros**: gráfico y lista de tus últimos puntajes frente a la línea de aprobación.

## Repaso adaptativo vs. práctica libre

En **Estudiar** eliges tópicos y cantidad, y luego uno de los dos modos:

- **Repaso adaptativo** (recomendado): arma la sesión según tu historial, en este orden:
  1. **Falladas**: las que fallaste la última vez (o acertaste marcando "No estoy seguro"). Disponibles de inmediato.
  2. **Toca repasar**: las que acertaste antes y cuya fecha de repaso ya llegó.
  3. **Nuevas**: las que nunca respondiste.

  Dentro de cada grupo van primero los tópicos con menor porcentaje de aciertos.
  Las que acertaste quedan **postergadas** hasta su fecha (1, 3, 7, 14 y luego 30 días a medida que las sigues acertando); un error las devuelve al inicio.
  Si no queda nada pendiente, la app te avisa que estás al día y cuándo vuelve la próxima.
- **Práctica libre**: preguntas al azar de los tópicos elegidos, incluidas las que ya dominas. Sus respuestas también alimentan el repaso.

## Formatos de importación (fase 1)

Descarga las plantillas desde la pestaña **Importar** o mira `backend/app/template_files/`.

| Formato | Resumen |
|---|---|
| **Markdown / TXT** | Cada pregunta empieza con `## `; alternativas `- [ ]` / `- [x]`; claves `Tema:`, `Tipo:`, `Explicación:`, `Referencia:` |
| **CSV** | Columnas `tema;tipo;enunciado;a;b;c;d;correcta;explicacion` (`,` o `;`, UTF-8 o ANSI de Excel). `correcta` = `B` o `A,C`; para V/F, `V` o `F` |
| **JSON** | `{"questions": [{"topic", "type", "stem", "options": [{"text", "correct"}], "explanation"}]}` |

**Preguntas Sí/No** (tipo `si_no`): cada alternativa es una afirmación y vale un punto. Ejemplo completo en `ejemplos/SC-900-preguntas-si-no.md`.

```markdown
## Pregunta 1
Tema: Describe security and compliance concepts
Tipo: si_no
Para cada afirmación, selecciona Sí si es verdadera o No si es falsa.
- [Sí] El cifrado simétrico usa la misma clave para cifrar y descifrar.
  > Motivo opcional: se muestra al corregir.
- [No] Un hash se puede descifrar con la clave correcta.
```

En CSV, `correcta` lleva las respuestas en orden (`Sí,No,Sí`); en JSON, `"correct": true/false` en cada afirmación. En práctica y repaso la pregunta cuenta como acertada solo si aciertas todas las afirmaciones.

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
