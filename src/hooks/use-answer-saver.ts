import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, sendJson } from "@/lib/api";

export type Answer = { questionId: number; choice?: number | null; text?: string };

const RETRY_MS = 3000;

/**
 * Saves quiz answers while the student works. Only one request runs at a time, so an older
 * answer can never arrive after a newer one and replace it.
 */
export const useAnswerSaver = (attemptId: number, onFinished: () => void) => {
  const waiting = useRef(new Map<number, Answer>());
  const isRunning = useRef(false);
  const timer = useRef<number>(undefined);
  const [status, setStatus] = useState<"saved" | "saving" | "offline">("saved");

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current);
    if (isRunning.current || waiting.current.size === 0) return;
    isRunning.current = true;
    const sending = waiting.current;
    waiting.current = new Map();

    try {
      await sendJson("PATCH", `attempts/${attemptId}/answers`, {
        answers: [...sending.values()],
      });
      if (waiting.current.size === 0) setStatus("saved");
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // The time ran out, or it was handed in from another tab.
        waiting.current.clear();
        onFinished();
      } else {
        // Try again, but keep any newer answer to the same question.
        waiting.current = new Map([...sending, ...waiting.current]);
        setStatus("offline");
        timer.current = window.setTimeout(flush, RETRY_MS);
      }
      isRunning.current = false;
      return;
    }
    isRunning.current = false;
    flush();
  }, [attemptId, onFinished]);

  /** Saves after a pause, or at once if `delay` is 0. */
  const save = useCallback(
    (answer: Answer, delay = 0) => {
      waiting.current.set(answer.questionId, answer);
      setStatus("saving");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(flush, delay);
    },
    [flush]
  );

  // Sends what's left when the student goes to another page.
  useEffect(
    () => () => {
      flush();
    },
    [flush]
  );

  return { save, status };
};
