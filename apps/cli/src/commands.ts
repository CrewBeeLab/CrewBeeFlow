export type CliCommandName =
  | "init"
  | "validate"
  | "run"
  | "status"
  | "events"
  | "artifacts"
  | "approve"
  | "reject"
  | "retry-node"
  | "cancel"
  | "doctor";

export interface CliCommandSpec {
  name: CliCommandName;
  description: string;
}

export const cliCommands: CliCommandSpec[] = [
  { name: "init", description: "Initialize CrewBeeFlow local configuration" },
  { name: "validate", description: "Validate a FlowSpec file" },
  { name: "run", description: "Start a FlowRun for a project" },
  { name: "status", description: "Print FlowRun status" },
  { name: "events", description: "Stream or list FlowRun events" },
  { name: "artifacts", description: "List FlowRun artifacts" },
  { name: "approve", description: "Approve a human gate" },
  { name: "reject", description: "Reject a human gate" },
  { name: "retry-node", description: "Retry a failed node" },
  { name: "cancel", description: "Cancel a FlowRun" },
  { name: "doctor", description: "Check local CrewBeeFlow dependencies" }
];
