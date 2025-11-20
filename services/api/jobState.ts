import { redis } from "../../common/redicClient";
import { createPresignedUrl } from "./s3";

export async function getJobStatusWithPresigned(jobId: string) {
    const key = `job:${jobId}`;
    const data = await redis.hgetall(key);

    // Job henüz worker tarafından işlenmedi
    if (!data || !data.status) {
        return { status: "pending" };
    }

    // Completed ama henüz bir URL yok
    if (data.status === "completed" && data.url) {
        // data.url → "generated/jobId.pdf"
        const presignedUrl = await createPresignedUrl(data.url);

        return {
            status: "completed",
            url: presignedUrl,
        };
    }

    // Diğer durumlar için fallback
    return { status: data.status };
}