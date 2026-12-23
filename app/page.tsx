"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, CalendarDays, ClipboardList, FileText, Info, ListTodo, LoaderCircle, UserRound } from "lucide-react";
import {
  DEMO_TRANSCRIPT,
  EMPTY_TRANSCRIPT_ERROR,
  LONG_TRANSCRIPT_ERROR,
  MAX_TRANSCRIPT_LENGTH,
  REQUEST_ERROR,
  type MeetingResult,
} from "../lib/meeting";

type FormError = { kind: "input" | "request"; message: string };

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<MeetingResult | null>(null);
  const [error, setError] = useState<FormError | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const transcriptField = useRef<HTMLTextAreaElement>(null);

  function updateTranscript(value: string) {
    setTranscript(value);
    setResult(null);
    if (error?.kind === "request" || value.trim()) {
      setError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    const trimmed = transcript.trim();
    if (!trimmed) {
      setError({ kind: "input", message: EMPTY_TRANSCRIPT_ERROR });
      transcriptField.current?.focus();
      return;
    }
    if (trimmed.length > MAX_TRANSCRIPT_LENGTH) {
      setError({ kind: "input", message: LONG_TRANSCRIPT_ERROR });
      transcriptField.current?.focus();
      return;
    }

    setError(null);
    setResult(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: trimmed }),
      });

      if (!response.ok) {
        const failure = await response.json().catch(() => null);
        setError({
          kind: "request",
          message: typeof failure?.error === "string" ? failure.error : REQUEST_ERROR,
        });
        return;
      }

      const meeting: MeetingResult = await response.json();
      setResult(meeting);
    } catch {
      setError({ kind: "request", message: REQUEST_ERROR });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="shell">
      <header className="site-header">
        <div className="container brand">
          <span className="brand-icon"><ClipboardList size={21} aria-hidden="true" /></span>
          Протокол
        </div>
      </header>

      <main className="container">
        <div className="intro">
          <h1>Итоги <span>встречи</span></h1>
          <p>Вставьте расшифровку, чтобы получить краткое резюме и список задач.</p>
        </div>

        <div className="workspace">
          <form className="card editor" onSubmit={handleSubmit}>
            <div className="card-header editor-header">
              <div className="card-heading">
                <span className="section-icon section-icon--violet"><FileText size={19} aria-hidden="true" /></span>
                <label htmlFor="transcript">Расшифровка</label>
              </div>
              <button
                className="example-button"
                type="button"
                disabled={isLoading}
                onClick={() => updateTranscript(DEMO_TRANSCRIPT)}
              >
                Подставить пример
              </button>
            </div>

            <div className="editor-body">
              <textarea
                id="transcript"
                ref={transcriptField}
                value={transcript}
                onChange={(event) => updateTranscript(event.target.value)}
                placeholder="Вставьте сюда текст встречи…"
                maxLength={MAX_TRANSCRIPT_LENGTH}
                readOnly={isLoading}
                aria-invalid={error?.kind === "input"}
                aria-describedby={error ? "transcript-count form-error" : "transcript-count"}
              />
              <div id="transcript-count" className="counter" aria-label={`Символов ${transcript.length} из ${MAX_TRANSCRIPT_LENGTH}`}>
                {transcript.length.toLocaleString("ru-RU")} / {MAX_TRANSCRIPT_LENGTH.toLocaleString("ru-RU")}
              </div>

              {error && <p className="form-error" id="form-error" role="alert">{error.message}</p>}

              <button className="submit-button" type="submit" disabled={isLoading}>
                {isLoading ? (
                  <><LoaderCircle className="spinner" size={18} aria-hidden="true" /> Обрабатываем встречу…</>
                ) : (
                  <>{error?.kind === "request" ? "Повторить запрос" : "Подвести итоги"} <ArrowRight size={18} aria-hidden="true" /></>
                )}
              </button>
              <p className="privacy-note"><Info size={15} aria-hidden="true" /> Текст передаётся в OpenAI для обработки.</p>
            </div>
          </form>

          <section className="results" aria-label="Результаты обработки" aria-busy={isLoading}>
            <section className="card result-card" aria-labelledby="summary-title">
              <div className="card-header">
                <div className="card-heading">
                  <span className="section-icon section-icon--amber"><FileText size={19} aria-hidden="true" /></span>
                  <h2 id="summary-title">Резюме встречи</h2>
                </div>
              </div>
              {result ? (
                <p className="summary">{result.summary}</p>
              ) : (
                <p className="placeholder">Здесь появятся ключевые решения встречи.</p>
              )}
            </section>

            <section className="card result-card" aria-labelledby="tasks-title">
              <div className="card-header">
                <div className="card-heading">
                  <span className="section-icon section-icon--mint"><ListTodo size={19} aria-hidden="true" /></span>
                  <h2 id="tasks-title">Задачи</h2>
                </div>
                {result && result.tasks.length > 0 && <span className="task-count" aria-label={`Количество задач: ${result.tasks.length}`}>{result.tasks.length}</span>}
              </div>

              {!result && <p className="placeholder">Здесь появятся согласованные задачи.</p>}
              {result?.tasks.length === 0 && <p className="placeholder no-tasks">На встрече задачи не обсуждали</p>}
              {result && result.tasks.length > 0 && (
                <ul className="task-list">
                  {result.tasks.map((task, index) => (
                    <li className="task" key={index}>
                      <p className="task-title">{task.title}</p>
                      {(task.assignee || task.dueDate) && (
                        <div className="task-details">
                          {task.assignee && <span><UserRound size={15} aria-hidden="true" /><span className="sr-only">Ответственный </span>{task.assignee}</span>}
                          {task.dueDate && <span><CalendarDays size={15} aria-hidden="true" /><span className="sr-only">Срок </span>{task.dueDate}</span>}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </section>
          <p className="sr-only" role="status">{isLoading ? "Обрабатываем встречу…" : result ? "Результат готов." : ""}</p>
        </div>
      </main>
    </div>
  );
}
