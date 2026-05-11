export type CliCommandName =
  | "validate"
  | "run"
  | "status"
  | "inspect"
  | "events"
  | "artifacts"
  | "cancel"
  | "doctor";

export interface CliCommandSpec {
  name: CliCommandName;
  description: string;
}

export const cliCommands: CliCommandSpec[] = [
  { name: "validate", description: "Validate a FlowSpec file" },
  { name: "run", description: "Start a FlowRun for a project" },
  { name: "status", description: "Print FlowRun status" },
  { name: "inspect", description: "Inspect FlowRun details including node attempts, gate decisions, and artifacts" },
  { name: "events", description: "Stream or list FlowRun events" },
  { name: "artifacts", description: "List FlowRun artifacts" },
  { name: "cancel", description: "Cancel a FlowRun" },
  { name: "doctor", description: "Check local CrewBeeFlow dependencies" }
];
