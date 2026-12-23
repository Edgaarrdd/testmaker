import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { Page } from "./components/TopBar";
import ExamsPage from "./pages/ExamsPage";
import ExamPage from "./pages/ExamPage";
import QuestionEditPage from "./pages/QuestionEditPage";
import QuizPage from "./pages/QuizPage";
import ResultPage from "./pages/ResultPage";
// Fuentes e íconos incluidos en la app: se ve igual sin conexión a internet.
import "@fontsource-variable/dm-sans/opsz.css";
import "@fontsource-variable/dm-sans/opsz-italic.css";
import "@fontsource-variable/faustina/index.css";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import "@material-symbols/font-400/outlined.css";
import "./styles.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ExamsPage />} />
        <Route path="/exams/:examId" element={<ExamPage />} />
        <Route path="/exams/:examId/questions/new" element={<QuestionEditPage />} />
        <Route path="/questions/:questionId/edit" element={<QuestionEditPage />} />
        <Route path="/quiz/:quizId" element={<QuizPage />} />
        <Route path="/quiz/:quizId/result" element={<ResultPage />} />
        <Route path="*" element={<Page><p>Página no encontrada. <Link to="/">Volver a Mis exámenes</Link></p></Page>} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
