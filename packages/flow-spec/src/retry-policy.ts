export interface RetryPolicy {
  maxAttempts: number;
  backoffSec?: number;
  backoffMultiplier?: number;
  retryOn?: Array<"timeout" | "backend_error" | "artifact_validation_failed">;
}
