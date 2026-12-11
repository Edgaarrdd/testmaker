from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import exams, imports, questions, quizzes

app = FastAPI(title="TestMaker API", version="0.1.0",
              description="Cuestionarios para preparar certificaciones.")

# Solo para desarrollo con `npm run dev`; en Docker el frontend llega por el mismo origen.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", tags=["sistema"])
def health():
    return {"status": "ok", "version": app.version}


for r in (exams.router, questions.router, imports.router, quizzes.router):
    app.include_router(r)
