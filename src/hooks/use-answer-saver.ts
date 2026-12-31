import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, sendJson } from "@/lib/api";

export type Answer = { questionId: number; choice: number | null };

const RETRY_MS = 3000;

/**
 * Saves quiz answers while the learner works. Only one request runs at a time, so an older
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

  const save = useCallback(
    (answer: Answer) => {
      waiting.current.set(answer.questionId, answer);
      setStatus("saving");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(flush, 0);
    },
    [flush]
  );

  // Sends what's left when the learner goes to another page.
  useEffect(
    () => () => {
      flush();
    },
    [flush]
  );

  return { save, status };
};
