import express, { Request, Response } from "express";
import crypto from "crypto";
import amqp from "amqplib";
import path from "path";
import cors from "cors";

import { GenerateRequest, QueueJob } from "../../common/types";
import { createPresignedUrl } from "./s3";
import { jobState } from "./jobState";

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

app.get("/status/:jobId", (req, res) => {
    const { jobId } = req.params;

    if (!jobState.has(jobId)) {
        return res.json({ status: "pending" });
    }

    return res.json({
        status: "completed",
        url: jobState.get(jobId)
    });
});

app.post("/callback", async (req, res) => {
    try {
        const { jobId } = req.body;

        if (!jobId) {
            return res.status(400).json({ error: "jobId missing" });
        }

        const key = `generated/${jobId}.pdf`;
        const url = await createPresignedUrl(key);

        jobState.set(jobId, url);

        console.log("callback: presigned URL created →", url);

        return res.json({ status: "completed", url });
    } catch (err) {
        console.error("callback error:", err);
        res.status(500).json({ error: "callback error" });
    }
});

app.use("/files", express.static(path.join(__dirname, "../worker/output")));

app.post("/generate", async (req: Request, res: Response) => {
    const body = req.body as GenerateRequest;

    // minimal schema check
    if (!body.templateId || !body.data) {
        return res.status(400).json({ error: "invalid payload" });
    }

    // idempotency (very basic)
    const hash = crypto
        .createHash("sha256")
        .update(JSON.stringify(body))
        .digest("hex");

    const job: QueueJob = {
        jobId: hash,
        templateId: body.templateId,
        data: body.data,
        callbackUrl: body.callbackUrl,
    };

    channel.sendToQueue(QUEUE, Buffer.from(JSON.stringify(job)), {
        persistent: true,
    });

    res.status(202).json({ jobId: hash });
});

app.listen(3000, () => console.log("api running on 3000"));