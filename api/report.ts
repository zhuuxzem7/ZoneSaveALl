import type { IncomingMessage, ServerResponse } from 'http';
import { processBugReportSubmission } from '../lib/bugReport.js';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Metode tidak diizinkan. Gunakan POST.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const result = await processBugReportSubmission({
      targetUrl: typeof body.targetUrl === 'string' ? body.targetUrl : '',
      platform: typeof body.platform === 'string' ? body.platform : 'umum',
      description: typeof body.description === 'string' ? body.description : '',
      reporterEmail: typeof body.reporterEmail === 'string' ? body.reporterEmail : '',
      reporterName: typeof body.reporterName === 'string' ? body.reporterName : '',
    });

    res.status(200).json({ ok: true, ...result });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Gagal mengirim laporan. Silakan coba lagi.';
    res.status(400).json({ error: message });
  }
}
