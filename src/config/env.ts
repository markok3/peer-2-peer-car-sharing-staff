/** Environment values used in the browser (NEXT_PUBLIC_*). Server-only values live in `serverEnv.ts`. */
export const env = {
  /** Base URL of the Spring Boot API, e.g. http://localhost:8080/api */
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api",
} as const;
