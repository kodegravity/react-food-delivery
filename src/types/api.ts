export interface ApiError {
  status: number;
  code?: string;
  message: string;
  correlationId?: string;
  fieldErrors?: Record<string, string>;
}

export function isApiError(e: unknown): e is ApiError {
  return typeof e === "object" && e !== null && "status" in e && "message" in e;
}

