# TestMaker — Plan de construcción

## 1. Objetivo

App personal y dockerizada para prepararse para certificaciones (AZ-900, MD-102, AWS, etc.):

1. **Cargar contenido** en Word, PDF, texto plano, Markdown, CSV o JSON, ya sea:
   - un **banco de preguntas** que ya existe (preguntas + alternativas + respuesta), o
   - **documentación** (Microsoft Learn, whitepapers de AWS, apuntes) a partir de la cual el sistema **genera** preguntas.
2. **Organizar por examen** (AZ-900, MD-102…) y por **tópico/dominio** de cada examen.
3. **Rendir cuestionarios**, guardar puntajes y el detalle de cada respuesta.
4. **Medir el dominio por tópico** y armar **repasos automáticos** con las áreas de peor rendimiento.

---

## 2. Arquitectura propuesta

```
┌────────────┐     HTTP      ┌──────────────────┐      ┌──────────────┐
│  frontend  │ ────────────▶ │     backend      │ ───▶ │   SQLite     │
│ React+Vite │   /api/*      │  FastAPI (Py)    │      │ (volumen)    │
│  (nginx)   │               │  parsers + IA    │      └──────────────┘
└────────────┘               └────────┬─────────┘
                                      │ opcional
                                      ▼
                         API de LLM (Claude) u Ollama local
```

| Pieza | Elección | Por qué |
|---|---|---|
| Backend | **Python 3.12 + FastAPI** | Las mejores librerías para leer documentos están en Python |
| Lectura de archivos | `python-docx`, `pymupdf` (PDF), `markdown`, `csv`/`json` | Cubre Word, PDF, TXT/MD, CSV y JSON |
| Base de datos | **SQLite** + SQLAlchemy + Alembic | Uso personal, sin servidor extra; se puede migrar a PostgreSQL si hace falta |
| Frontend | **React + Vite + TypeScript**, gráficos con Recharts | Interfaz ágil para rendir quizzes y un dashboard |
| Contenedores | `docker compose` con 2 servicios (`api`, `web`) + volumen `data` | Un solo `docker compose up` |
| IA (fase 5) | Proveedor intercambiable: API de Claude **o** Ollama local | La clave va en `.env`, nunca en el código |

> **Ubicación:** el proyecto vive en `C:\testmaker` (fuera de OneDrive). Aun así, la base SQLite va en un **volumen con nombre de Docker** (`testmaker_data`) y no en una carpeta montada desde Windows, porque SQLite funciona mal y lento sobre carpetas compartidas con el host. El respaldo se hace con un export (ver fase 6).

### Estructura del repositorio

```
testmaker/
├─ docker-compose.yml
├─ .env.example
├─ PLAN.md
├─ backend/
│  ├─ Dockerfile
│  ├─ pyproject.toml
│  └─ app/
│     ├─ main.py
│     ├─ models.py          # SQLAlchemy
│     ├─ schemas.py         # Pydantic
│     ├─ routers/           # exams, topics, questions, imports, quizzes, stats
│     ├─ importers/         # docx.py, pdf.py, text.py, csv_json.py, parser.py
│     ├─ generator/         # generación de preguntas con LLM
│     └─ services/          # scoring, selección adaptativa, repetición espaciada
│  └─ tests/
└─ frontend/
   ├─ Dockerfile
   └─ src/ (pages: Exámenes, Importar, Quiz, Resultados, Dashboard)
```

---

## 3. Modelo de datos

| Tabla | Campos clave |
|---|---|
| **Exam** | id, código (`AZ-900`), nombre, proveedor (Microsoft/AWS), puntaje de aprobación, duración (min), n.º de preguntas del examen real, **versión del temario** (p. ej. "skills measured 20-jul-2026"), **fecha objetivo** para rendirlo |
| **Topic** | id, exam_id, nombre, peso mínimo y máximo % (Microsoft publica rangos, p. ej. 25–30 %), padre → jerarquía **dominio → área → objetivo**, activo (para temarios que cambian) |
| **SourceDocument** | id, exam_id, nombre de archivo, tipo (banco / documentación), hash, fecha de carga |
| **Question** | id, exam_id, topic_id, tipo (`single`, `multiple`, `true_false`, `yes_no`), enunciado, explicación, n.º de respuestas a elegir ("elige 2"), idioma (es/en), dificultad, origen (importada / plantilla / IA), source_document_id, referencia (página o sección), estado (`borrador` / `aprobada`), **marcada para revisar**, **notas personales** |
| **Option** | id, question_id, texto, es_correcta (en Sí/No: la respuesta es "Sí"), motivo, orden |
| **Media** (fase 2) | id, question_id, archivo de imagen extraído del Word/PDF |
| **QuizSession** | id, exam_id, modo (práctica / simulacro / repaso), estado (`en_curso` / `terminada`), orden de preguntas y alternativas, inicio, fin, puntaje |
| **Answer** | id, session_id, question_id, opciones elegidas (en Sí/No, también las respondidas "No"), es_correcta, **"no estaba seguro"**, tiempo (s) |
| **QuestionStats** | question_id, intentos, aciertos, caja Leitner, próxima revisión |

Las estadísticas por tópico se **calculan** a partir de `Answer` (no se guardan duplicadas).

---

## 4. Flujo de importación

### 4.1 Banco de preguntas existente
1. Subir archivo → se extrae el texto (DOCX/PDF/TXT/MD) o se lee directo (CSV/JSON).
2. **Parser heurístico** que reconoce los formatos típicos:
   ```
   1. ¿Qué modelo de servicio…?
   A) IaaS
   B) PaaS
   C) SaaS
   Respuesta: B
   Explicación: …
   Tópico: Cloud concepts
   ```
   (variantes: `a.`, `(a)`, `Answer:`, `Correct:`, respuesta marcada con `*`, negrita en Word, etc.)
3. **Pantalla de previsualización**: lista de preguntas detectadas, con las que fallaron el parseo marcadas; se pueden corregir, asignar tópico y aprobar antes de guardar.
4. Detección de duplicados (hash del enunciado normalizado; en las Sí/No también cuentan las afirmaciones).
5. Plantillas oficiales descargables (`plantilla.md`, `plantilla.csv`, `plantilla.json`) para cuando quieras escribir tus propias preguntas.

### 4.2 Documentación → preguntas generadas (fase 5)
1. Extraer texto y dividirlo por secciones/encabezados (chunks de ~1.500 tokens).
2. Para cada chunk, el LLM recibe la lista de tópicos del examen y devuelve JSON validado: enunciado, alternativas, correcta, explicación, tópico, referencia a la sección.
3. Las preguntas quedan en **borrador** → se revisan y aprueban en la misma pantalla de previsualización.
4. Control de costos: elegir cuántas preguntas por documento y mostrar una estimación antes de generar.

---

## 5. Modos de cuestionario

| Modo | Comportamiento |
|---|---|
| **Práctica** | Filtrar por examen/tópico; feedback inmediato con explicación después de cada pregunta |
| **Simulacro** | N preguntas distribuidas según el **peso de cada dominio**, temporizador, sin feedback hasta el final, puntaje en escala 1–1000 (aprobación 700 en Microsoft) |
| **Repaso adaptativo** | Arma la sesión con prioridad: preguntas falladas que tocan repaso → tópicos débiles → preguntas nunca vistas |
| **Solo falladas** | Repite las preguntas respondidas mal en la última sesión |

Las alternativas se mezclan en cada intento (para no memorizar "la C"), salvo las que no tienen sentido mezcladas ("Todas las anteriores").

En todos los modos:
- **Pausar y retomar**: una sesión sin terminar se puede continuar después.
- **Marcar pregunta** para revisarla más tarde y agregarle **notas personales**.
- **"No estaba seguro"**: un acierto marcado así cuenta como acierto en el puntaje, pero no sube la pregunta de caja en la repetición espaciada (adivinar no es dominar).
- **Editar/corregir** una pregunta desde el mismo quiz si se detecta un error.

Tipos de pregunta del estilo Microsoft: **Sí/No por afirmación** ✅ (normalmente tres afirmaciones, un punto cada una) y **casos de estudio** (un escenario compartido con varias preguntas, pendiente en la fase 4).

---

## 6. Evaluación y repaso de los tópicos débiles

**Dominio por tópico** = % de aciertos ponderado por recencia (las últimas respuestas pesan más), mostrado solo si hay un mínimo de respuestas (p. ej. ≥ 5) para no sacar conclusiones con poca muestra.

| Nivel | Criterio |
|---|---|
| 🔴 Débil | < 60 % |
| 🟡 En progreso | 60–79 % |
| 🟢 Dominado | ≥ 80 % |

**Índice de preparación del examen** = Σ (dominio del tópico × peso del tópico en el examen).

**Selección del repaso:**
- 60 % de las preguntas de tópicos 🔴, 30 % de 🟡, 10 % de 🟢 (para no olvidar).
- Dentro de cada tópico, **repetición espaciada (sistema Leitner)**: un acierto sube la pregunta de caja (se revisa en 1 → 3 → 7 → 14 días); un error la devuelve a la caja 1.

**Dashboard:** barras de dominio por tópico, evolución del puntaje en el tiempo, índice de preparación, preguntas "problemáticas" (las más falladas) y botón **"Repasar mis puntos débiles"**.

---

## 7. Fases de desarrollo

**Estado (23-dic-2026):** fases 0 y 1 completas ✅. Adelantados por el examen AZ-900 del 17-dic: repaso adaptativo (falladas → vencidas → nuevas, tópicos débiles primero, Leitner) ✅, simulacro con pesos por dominio, temporizador, marcas y puntaje estimado ✅, y vista de preparación por dominio con índice ponderado e historial de simulacros ✅. AZ-900 aprobado el 17-dic con 810. Después: registro del resultado real, nuevo diseño visual con modo oscuro y preguntas Sí/No por afirmación ✅. Siguiente examen: SC-900. Pendiente: fase 2 (Word/PDF), resto de fase 3 (evolución por tópico en el tiempo), casos de estudio (fase 4), fase 5 y resto de la 6.

| Fase | Entregable | Resultado al terminar |
|---|---|---|
| **0. Base** | Repo, `docker-compose.yml`, FastAPI con `/health`, React con página inicial, volumen de datos, puertos solo en `127.0.0.1` | `docker compose up` levanta ambos servicios |
| **1. Núcleo (MVP)** | Modelo de datos + migraciones (Alembic) + CRUD de exámenes/tópicos + importación desde plantilla JSON/CSV/MD con previsualización + modo práctica (pausar/retomar, marcar, "no estaba seguro") + guardado de respuestas y estadísticas por pregunta + AZ-900 precargado | Ya se puede estudiar con preguntas propias |
| **2. Importadores** | Extracción DOCX/PDF/TXT + parser heurístico + imágenes de las preguntas + pantalla de corrección + duplicados | Cargar bancos de preguntas en cualquier formato |
| **3. Puntajes y dashboard** | Historial de sesiones, dominio por tópico, índice de preparación, gráficos, cuenta regresiva a la fecha objetivo | Ver dónde estás mejor y peor preparado |
| **4. Repaso adaptativo** | Simulacro con pesos y temporizador, repaso adaptativo, Leitner, modo "solo falladas", preguntas Sí/No y casos de estudio | El sistema decide qué repasar |
| **5. Generación con IA** | Chunking de documentación, generación con LLM, validación JSON, flujo de aprobación | Subir documentación y obtener preguntas |
| **6. Pulido** | Export/import de respaldo (JSON), búsqueda de preguntas, atajos de teclado, modo oscuro, más tests | App estable para uso diario |

**Primer caso de prueba:** AZ-900 precargado con el temario vigente (*skills measured* del 20 de julio de 2026): Describe cloud concepts (25–30 %), Describe Azure architecture and services (35–40 %) y Describe Azure management and governance (30–35 %), cada uno con sus áreas. Cuando Microsoft actualice el temario, los tópicos viejos se desactivan sin borrar el historial.

---

## 8. Riesgos y consideraciones

- **PDF escaneados:** sin texto seleccionable no se pueden parsear; se puede agregar OCR (Tesseract) más adelante si aparece el caso.
- **Formatos de banco muy irregulares:** por eso existe la pantalla de previsualización y corrección; nada se guarda sin revisar.
- **Calidad de preguntas generadas por IA:** siempre quedan en borrador y cada una lleva su referencia a la sección de origen para verificarla.
- **Costo/privacidad de la IA:** la API de Claude da mejor calidad pero tiene costo por uso; Ollama es gratis y local pero exige más hardware y la calidad baja en modelos pequeños.
- **Origen de las preguntas:** los "dumps" de preguntas reales del examen infringen el acuerdo de confidencialidad de Microsoft/AWS; usar preguntas de práctica oficiales, propias o generadas desde la documentación.
- **Respaldo:** export JSON periódico fuera del volumen de Docker.
- **Windows:** requiere Docker Desktop con WSL2. El repo lleva `.gitattributes` con finales de línea LF para que los scripts no fallen dentro de los contenedores.
- **Seguridad:** los puertos se publican solo en `127.0.0.1` (no quedan expuestos en la red), los archivos subidos tienen límite de tamaño (20 MB) y el texto de las preguntas se muestra como texto, nunca como HTML.
- **Temarios que cambian:** Microsoft actualiza los *skills measured* varias veces al año; el examen guarda la versión del temario y los tópicos se pueden desactivar sin perder estadísticas.

---

## 9. Decisiones pendientes

1. Proveedor de IA para la fase 5: API de Claude, Ollama local o ambos (intercambiables).
2. ¿Acceso solo desde tu PC (localhost) o también desde el celular en la red local? (Si es lo segundo, agregar login simple.)
3. ¿Hay ya algún banco de preguntas real para probar el parser de la fase 2? Tener 1–2 archivos de muestra temprano ayuda mucho.
