export interface TraceContext {
  traceId: string;
  spanId?: string;
}

export function createTraceContext(prefix = "trace"): TraceContext {
  return { traceId: `${prefix}-${Date.now().toString(36)}` };
}
