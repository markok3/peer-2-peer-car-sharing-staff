/** Error body of the Spring Boot API (`ErrorResponse`), or a network failure with status 0. */
export type ApiError = {
  path?: string;
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
  timestamp?: string;
};
