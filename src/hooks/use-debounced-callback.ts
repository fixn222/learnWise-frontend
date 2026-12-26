import { useEffect, useRef } from "react";

/** Runs the callback once calls have stopped for `delay` milliseconds. */
export const useDebouncedCallback = <T,>(
  callback: (value: T) => void,
  delay = 300
) => {
  const latest = useRef(callback);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    latest.current = callback;
  }, [callback]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (value: T) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => latest.current(value), delay);
  };
};
