import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import ExamsPage from "./pages/ExamsPage";
import ExamPage from "./pages/ExamPage";
import QuestionEditPage from "./pages/QuestionEditPage";
import QuizPage from "./pages/QuizPage";
import ResultPage from "./pages/ResultPage";
import "./styles.css";

function App() {
  return (
    <BrowserRouter>
      <header className="topbar">
        <Link to="/" className="brand">📝 TestMaker</Link>
        <span className="muted small">Preparación de certificaciones</span>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<ExamsPage />} />
          <Route path="/exams/:examId" element={<ExamPage />} />
          <Route path="/exams/:examId/questions/new" element={<QuestionEditPage />} />
          <Route path="/questions/:questionId/edit" element={<QuestionEditPage />} />
          <Route path="/quiz/:quizId" element={<QuizPage />} />
          <Route path="/quiz/:quizId/result" element={<ResultPage />} />
          <Route path="*" element={<p>Página no encontrada. <Link to="/">Volver</Link></p>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
