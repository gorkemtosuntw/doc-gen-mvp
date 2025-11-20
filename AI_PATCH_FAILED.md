Bu görevi yerine getirmek için `GenerateRequest` arayüzüne bir `timestamp` alaný eklememiz gerekiyor. Þu deðiþikliði yapacaðýz:

FILE: common/types.ts
<<<<<<< SEARCH
export interface GenerateRequest {
    templateId: string;
    data: Record<string, any>;
}
=======
export interface GenerateRequest {
    templateId: string;
    data: Record<string, any>;
    timestamp: string; // Yeni eklenen timestamp alaný
}
>>>>>>> REPLACE