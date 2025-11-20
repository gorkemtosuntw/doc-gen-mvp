export interface GenerateRequest {
    templateId: string;
    data: Record<string, any>;
}

export interface QueueJob {
    jobId: string;
    templateId: string;
    data: Record<string, any>;
}