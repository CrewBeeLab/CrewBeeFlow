import { LocalRunner } from "../../../packages/runner-local/src/index.ts";

export interface RunnerHost {
  runner: LocalRunner;
}

export function createRunnerHost(): RunnerHost {
  return { runner: new LocalRunner() };
}
