import amqp from "amqplib";
import puppeteer from "puppeteer";
import axios from "axios";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { fromEnv } from "@aws-sdk/credential-provider-env";
import "dotenv/config";

import { QueueJob } from "../../common/types";
import { renderTemplate } from "../template-service";
import { redis } from "../../common/redicClient";

const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: fromEnv(),
});

const QUEUE = "pdf_generation_queue";

async function start() {
    const conn = await amqp.connect("amqp://localhost");
    const channel = await conn.createChannel();
    await channel.assertQueue(QUEUE, { durable: true });
    channel.prefetch(1);

    console.log("worker waiting...");

    channel.consume(QUEUE, async (msg) => {
        if (!msg) return;

        const job = JSON.parse(msg.content.toString()) as QueueJob;
        console.log("processing", job.jobId);

        const html = renderTemplate(job.templateId, job.data);

        const browser = await puppeteer.launch({ headless: true });
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: "networkidle2" });

        const pdfUint8 = await page.pdf({
            format: "A4",
            printBackground: true
        });
        const pdfBuffer = Buffer.from(pdfUint8);

        await browser.close();
        await uploadPdfToS3(job.jobId, pdfBuffer);

        await redis.hmset(`job:${job.jobId}`, {
            status: "completed",
            url: `generated/${job.jobId}.pdf`
        });

        channel.ack(msg);
    });
}

export async function uploadPdfToS3(jobId: string, pdfBuffer: Buffer) {
    const bucket = process.env.S3_BUCKET!;
    const key = `generated/${jobId}.pdf`;

    await s3.send(
        new PutObjectCommand({
            Bucket: bucket,
            Key: key,
            Body: pdfBuffer,
            ContentType: "application/pdf",
        })
    );

    return { key };
}

start();