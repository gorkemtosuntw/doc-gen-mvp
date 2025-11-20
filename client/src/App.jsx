import { useState, useEffect } from "react";

export default function App() {
    const [name, setName] = useState("");
    const [amount, setAmount] = useState("");
    const [jobId, setJobId] = useState(null);
    const [pdfUrl, setPdfUrl] = useState(null);

    useEffect(() => {
        if (!jobId) return;

        const interval = setInterval(async () => {
            const res = await fetch(`http://localhost:3000/status/${jobId}`);
            const json = await res.json();

            if (json.status === "completed") {
                setPdfUrl(json.url);
                clearInterval(interval);
            }
        }, 2000);

        return () => clearInterval(interval);
    }, [jobId]);

    const generate = async () => {
        setPdfUrl(null);

        const res = await fetch("http://localhost:3000/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                templateId: "invoice_v1",
                data: { name, amount },
                callbackUrl: "http://localhost:3000/callback",
            }),
        });

        const json = await res.json();
        setJobId(json.jobId);
    };

    return (
        <div className="p-10 max-w-xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">PDF Generator</h1>

            <div className="space-y-4">
                <input
                    className="w-full p-2 border rounded"
                    placeholder="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />

                <input
                    className="w-full p-2 border rounded"
                    placeholder="Amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                />

                <button
                    className="px-4 py-2 bg-blue-600 text-white rounded"
                    onClick={generate}
                >
                    Generate PDF
                </button>
            </div>

            {jobId && <p className="mt-4 text-gray-600">Job ID: {jobId}</p>}

            {pdfUrl && (
                <a
                    className="block mt-6 text-blue-600 underline"
                    href={pdfUrl}
                    target="_blank"
                >
                    Download PDF
                </a>
            )}
        </div>
    );
}
