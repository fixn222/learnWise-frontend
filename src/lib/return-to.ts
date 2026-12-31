const KEY = "learnwise:return-to";
const KEEP_MS = 24 * 60 * 60 * 1000;

/**
 * Remembers the course a visitor wanted while they create an account. It's kept in the browser,
 * because the link in the verification email opens in a new tab.
 */
export const rememberCourse = (path: string) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ path, expires: Date.now() + KEEP_MS }));
  } catch {
    // Storage can be turned off. They just land on the course list instead.
  }
};

export const rememberedCourse = (): string | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return saved?.expires > Date.now() && /^\/courses\/\d+$/.test(saved.path)
      ? saved.path
      : null;
  } catch {
    return null;
  }
};

export const forgetCourse = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing was stored.
  }
};
