/** Shared shape for `useActionState` forms. Kept outside "use server" files. */
export interface FormState {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
}

export const emptyFormState: FormState = {};

/** Turns the API's grouped validation errors into one message per field. */
export function firstFieldErrors(
  grouped: Record<string, string[]> | undefined,
): Record<string, string> | undefined {
  if (!grouped) return undefined;
  return Object.fromEntries(
    Object.entries(grouped).map(([field, messages]) => [field, messages[0]]),
  );
}
