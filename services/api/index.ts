import express, { Request, Response } from "express";
import crypto from "crypto";
import amqp from "amqplib";
import path from "path";
import cors from "cors";

import { GenerateRequest, QueueJob } from "../../common/types";
import { createPresignedUrl } from "./s3";
import { getJobStatusWithPresigned } from "./jobState";
import { redis } from "../../common/redicClient";

const app = express();
app.use(express.json());
app.use(cors());

const QUEUE = "pdf_generation_queue";
let channel: amqp.Channel;

async function initQueue() {
    const conn = await amqp.connect("amqp://localhost");
    channel = await conn.createChannel();
    await channel.assertQueue(QUEUE, { durable: true });
}

initQueue();

app.get("/status/:jobId", async (req, res) => {
    try {
        const { jobId } = req.params;

        const state = await getJobStatusWithPresigned(jobId);

        return res.json(state);
    } catch (err) {
        console.error("status error:", err);
        return res.status(500).json({ error: "internal error" });
    }
});

app.post("/generate", async (req: Request, res: Response) => {
    try {
        const { templateId, data } = req.body;
        if (!templateId || !data) {
            return res.status(400).json({ error: "invalid payload" });
        }

        const payloadForHash = JSON.stringify({ templateId, data });
        const idempotencyKey = crypto
            .createHash("sha256")
            .update(payloadForHash)
            .digest("hex");

        const redisKey = `idem:${idempotencyKey}`;

        const existingJobId = await redis.get(redisKey);
        if (existingJobId) {
            return res.status(202).json({
                jobId: existingJobId,
                idempotent: true
            });
        }

        const jobId = crypto.randomUUID(); // veya idempotencyKey’i direkt jobId de yapabilirsin

        await redis.set(redisKey, jobId, "EX", 60 * 60 * 24); // 24 saat sakla

        const job: QueueJob = {
            jobId,
            templateId,
            data,
        };

        channel.sendToQueue("pdf_generation_queue", Buffer.from(JSON.stringify(job)), {
            persistent: true
        });

        return res.status(202).json({
            jobId,
            idempotent: false
        });
    } catch (err) {
        console.error("generate error:", err);
        return res.status(500).json({ error: "internal error" });
    }
});

app.listen(3000, () => console.log("api running on 3000"));