export const MAX_TRANSCRIPT_LENGTH = 20_000;

export const DEMO_TRANSCRIPT =
  "Договорились выпустить первую версию в пятницу. Аня подготовит макет, Борис проверит форму";

export const EMPTY_TRANSCRIPT_ERROR = "Вставьте текст расшифровки, чтобы подвести итоги.";
export const LONG_TRANSCRIPT_ERROR = "Сократите расшифровку до 20 000 символов.";
export const REQUEST_ERROR = "Не удалось обработать встречу. Попробуйте ещё раз.";

export type MeetingResult = {
  summary: string;
  tasks: {
    title: string;
    assignee: string | null;
    dueDate: string | null;
  }[];
};
