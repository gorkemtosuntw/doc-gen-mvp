import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import "dotenv/config";

export const s3 = new S3Client({
    region: process.env.AWS_REGION
});

export async function createPresignedUrl(key: string) {
    const bucket = process.env.S3_BUCKET!;
    const command = new GetObjectCommand({ Bucket: bucket, Key: key });

    return await getSignedUrl(s3, command, { expiresIn: 60 * 15 }); // 15 dk
}