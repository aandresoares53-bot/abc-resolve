/**
 * Cloudflare Worker — Geração de imagem espiritual via Workers AI (FLUX)
 * Deploy: wrangler deploy --config workers/wrangler-espiritual-img.toml
 */

export interface Env {
  AI: Ai;
  ALLOWED_ORIGIN: string; // ex: https://promptespiritual.vercel.app
}

const CORS_HEADERS = (origin: string) => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
});

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') || '*';
    const allowedOrigin = env.ALLOWED_ORIGIN || 'https://promptespiritual.vercel.app';

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS(allowedOrigin) });
    }

    const url = new URL(request.url);

    if (url.pathname === '/generate' && request.method === 'POST') {
      return handleGenerate(request, env, allowedOrigin);
    }

    return new Response('Not found', { status: 404 });
  },
};

async function handleGenerate(request: Request, env: Env, allowedOrigin: string): Promise<Response> {
  let body: { prompt?: string; entity?: string };
  try {
    body = await request.json();
  } catch {
    return jsonError('Invalid JSON', 400, allowedOrigin);
  }

  const prompt = (body.prompt || '').trim();
  if (!prompt || prompt.length < 10) {
    return jsonError('Prompt muito curto', 400, allowedOrigin);
  }

  // Sanitize: truncate to 1024 chars
  const safePT = prompt.slice(0, 1024);

  try {
    // @cf/black-forest-labs/flux-1-schnell — rápido e sem custo de tokens extras
    const response = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', {
      prompt: safePT,
      num_steps: 8,
    } as Parameters<typeof env.AI.run>[1]);

    // Workers AI retorna ReadableStream ou ArrayBuffer com a imagem
    let imageBytes: ArrayBuffer;
    if (response instanceof ReadableStream) {
      imageBytes = await streamToArrayBuffer(response);
    } else if (response instanceof ArrayBuffer) {
      imageBytes = response;
    } else if (response && typeof response === 'object' && 'image' in response) {
      // Alguns modelos retornam { image: base64string }
      const b64 = (response as { image: string }).image;
      imageBytes = base64ToArrayBuffer(b64);
    } else {
      throw new Error('Formato de resposta inesperado da IA');
    }

    // Converte para base64 data URL para retornar ao cliente
    const base64 = arrayBufferToBase64(imageBytes);
    const dataUrl = `data:image/png;base64,${base64}`;

    return new Response(JSON.stringify({ url: dataUrl }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        ...CORS_HEADERS(allowedOrigin),
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido';
    return jsonError('Falha ao gerar imagem: ' + msg, 500, allowedOrigin);
  }
}

function jsonError(msg: string, status: number, origin: string): Response {
  return new Response(JSON.stringify({ error: msg }), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS(origin) },
  });
}

async function streamToArrayBuffer(stream: ReadableStream): Promise<ArrayBuffer> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }
  const totalLength = chunks.reduce((n, c) => n + c.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result.buffer;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}
