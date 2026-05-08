export interface CrewBeeFlowClientOptions {
  baseUrl: string;
}

export class CrewBeeFlowClient {
  readonly baseUrl: string;

  constructor(options: CrewBeeFlowClientOptions) {
    this.baseUrl = options.baseUrl;
  }
}
