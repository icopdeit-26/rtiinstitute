export type FormSubmissionAttempt = { body: string; key: string };

export function formSubmissionAttempt(body: string, previous: FormSubmissionAttempt | null): FormSubmissionAttempt {
  if (previous?.body === body) return previous;
  return { body, key: crypto.randomUUID() };
}
