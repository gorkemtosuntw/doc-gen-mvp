export interface GenerateRequest {
    templateId: string;
    data: Record<string, any>;
    timestamp: string;
}

export interface QueueJob {
    jobId: string;
    templateId: string;
    data: Record<string, any>;
}