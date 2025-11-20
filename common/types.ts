export interface GenerateRequest {
    templateId: string;
    data: Record<string, any>;
    callbackUrl: string;
}

export interface QueueJob {
    jobId: string;
    templateId: string;
    data: Record<string, any>;
    callbackUrl: string;
}