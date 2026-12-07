import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import type { ApiError } from "@/models/ApiError";

/**
 * Shows the API's validation errors (`fieldErrors` of a 400/422) under the matching fields of a React Hook Form.
 * Errors for fields the form does not have stay in the step's general error message.
 */
export function applyServerErrors<T extends FieldValues>(form: UseFormReturn<T>, error: unknown) {
  const fieldErrors = (error as Partial<ApiError> | undefined)?.fieldErrors;
  if (!fieldErrors) return;
  const names = Object.keys(form.getValues());
  for (const [name, message] of Object.entries(fieldErrors)) {
    if (names.includes(name)) {
      form.setError(name as Path<T>, { type: "server", message });
    }
  }
}
