export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

/** The date is only added when it isn't today. */
export const formatTime = (value: string) =>
  new Date(value).toDateString() === new Date().toDateString()
    ? new Date(value).toLocaleTimeString(undefined, { timeStyle: "short" })
    : formatDateTime(value);

/** The same day everywhere, so it always matches the date printed on the certificate. */
export const formatIssueDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, { dateStyle: "long", timeZone: "UTC" });

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, { dateStyle: "long" });
