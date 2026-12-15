import WS from "npm:ws@8";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const TABLE = "diisoo_lecons";
const EN_VOICE = "en-US-AndrewNeural";
const ALLOWED_ORIGINS = ["https://babadiisoo.github.io", "https://diisoo.sn", "https://www.diisoo.sn"];
const OOLEL_BASE = "https://soynade-research-oolel-voices-demo.hf.space";
const OOLEL_ENDPOINT = "generate_tts_audio";
const OOLEL_MAX_CHARS = 500;
const MAX_PAR_PERSONNE = 25;
const MAX_TOTAL_JOUR = 200;
const OOLEL_PROMPT = {
  path: "/tmp/gradio/52946abc9f0eeb0a44499fd3ea635b4aabfdff215a6914360a4f627ab00699d9/8_1_c.wav",
  orig_name: "8_1_c.wav",
  meta: { _type: "gradio.FileData" },
};
const TRUSTED_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const CHROME = "143.0.3650.75";
const GEC_VERSION = "1-" + CHROME;

const HF_TOKEN = Deno.env.get("HF_TOKEN") ?? "";
const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

type Audio = { b64: string; mime: string };
const CACHE = new Map<string, Audio>();
const INFLIGHT = new Map<string, Promise<Audio>>();

class LimiteErreur extends Error {}

// ---- debut pur : nettoyage du texte et coupe des parasites (testable sans reseau)
function nettoyerTexte(t: string): string {
  const avant = String(t || "");
  const n = avant
    .replace(/[​-‍﻿]/g, "")
    .replace(/…/g, "...")
    .replace(/\s+([?!.,;:])/g, "$1")
    .replace(/([?!])[?!]+/g, "$1")
    .replace(/[^\p{L}\p{N}\s'’?!.,;:\-]/gu, " ")
    .replace(/\s+([?!.,;:])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return n || avant.replace(/\s+/g, " ").trim();
}

function coupeFin(x: Float32Array, sr: number, texte: string): number | null {
  const lettres = (String(texte || "").match(/\p{L}/gu) || []).length;
  if (!lettres || lettres > 24 || /(?:^|[^\p{L}])\p{L}(?:-\p{L}){2,}/u.test(String(texte || ""))) return null;
  const fr = Math.max(1, Math.round(sr * 0.02)), nf = Math.floor(x.length / fr);
  if (nf < 10) return null;
  const rms = new Float32Array(nf);
  for (let i = 0; i < nf; i++) { let a = 0; for (let j = i * fr, e = j + fr; j < e; j++) a += x[j] * x[j]; rms[i] = Math.sqrt(a / fr); }
  const tri = Array.from(rms).sort((a, b) => a - b);
  const seuil = Math.max(0.004, tri[Math.floor(nf * 0.95)] * 0.08);
  const parle = (i: number) => rms[i] >= seuil;
  let f0 = 0; while (f0 < nf && !parle(f0)) f0++;
  if (f0 >= nf) return null;
  const rafales: number[][] = []; let a = f0, dernier = f0, silence = 0;
  for (let i = f0 + 1; i < nf; i++) {
    if (parle(i)) { dernier = i; silence = 0; }
    else if (++silence >= 15 && a >= 0) { rafales.push([a, dernier]); a = -1; }
    if (a < 0 && parle(i)) a = i;
  }
  if (a >= 0) rafales.push([a, dernier]);
  const E = 0.095 * lettres + 0.25, limite = 1.3 * E + 0.25;
  const duree = (fin: number) => (fin + 1 - f0) * 0.02;
  if (duree(rafales[rafales.length - 1][1]) <= limite) return null;
  let coupe = -1;
  for (const r of rafales) { const d = duree(r[1]); if (d >= 0.6 * E && d <= limite) { coupe = r[1]; break; } }
  if (coupe < 0) {
    const lisse = (i: number) => (rms[i - 1] + rms[i] + rms[i + 1]) / 3;
    const debut = f0 + Math.ceil(0.75 * E / 0.02), fin = Math.min(nf - 2, f0 + Math.floor(limite / 0.02));
    const voix = Array.from(rms).filter((v) => v >= seuil).sort((p, q) => p - q), mediane = voix[Math.floor(voix.length / 2)] || seuil;
    let mini = 1e9, im = -1;
    for (let i = Math.max(1, debut); i <= fin; i++) { const v = lisse(i); if (v < mini) { mini = v; im = i; } }
    coupe = (im > 0 && mini < 0.45 * mediane) ? im : f0 + Math.ceil((1.1 * E + 0.2) / 0.02);
  }
  const fin = Math.min(x.length, (coupe + 1) * fr + Math.round(sr * 0.05));
  return fin < x.length - fr ? fin : null;
}

function fromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function toBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function coupeWav(a: Audio, texte: string): Audio {
  try {
    if (!a.b64.startsWith("UklGR")) return a;
    const b = fromBase64(a.b64);
    const dv = new DataView(b.buffer);
    const tag = (o: number) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
    if (b.length < 44 || tag(8) !== "WAVE") return a;
    let p = 12, fmtOk = false, sr = 0, dataOff = -1, dataLen = 0;
    while (p + 8 <= b.length) {
      const id = tag(p), len = dv.getUint32(p + 4, true);
      if (id === "fmt ") {
        fmtOk = dv.getUint16(p + 8, true) === 1 && dv.getUint16(p + 10, true) === 1 && dv.getUint16(p + 22, true) === 16;
        sr = dv.getUint32(p + 12, true);
      } else if (id === "data") {
        dataOff = p + 8;
        dataLen = Math.min(len, b.length - dataOff);
        break;
      }
      p += 8 + len + (len & 1);
    }
    if (!fmtOk || dataOff < 0 || !sr) return a;
    const n = Math.floor(dataLen / 2);
    const x = new Float32Array(n);
    for (let i = 0; i < n; i++) x[i] = dv.getInt16(dataOff + 2 * i, true) / 32768;
    const fin = coupeFin(x, sr, texte);
    if (!fin) return a;
    const fondu = Math.min(fin, Math.round(sr * 0.1));
    const out = new Uint8Array(dataOff + fin * 2);
    out.set(b.subarray(0, dataOff));
    const dv2 = new DataView(out.buffer);
    for (let i = 0; i < fin; i++) {
      let v = dv.getInt16(dataOff + 2 * i, true);
      const k = fin - 1 - i;
      if (k < fondu) v = Math.round(v * (k / fondu));
      dv2.setInt16(dataOff + 2 * i, v, true);
    }
    dv2.setUint32(4, out.length - 8, true);
    dv2.setUint32(dataOff - 4, fin * 2, true);
    console.log("parasite coupe:", texte.slice(0, 40), (n / sr).toFixed(2) + "s ->", (fin / sr).toFixed(2) + "s");
    return { b64: toBase64(out), mime: a.mime };
  } catch (e) {
    console.error("coupe wav:", e);
    return a;
  }
}
// ---- fin pur

function cacheSet(k: string, v: Audio) {
  if (CACHE.size >= 100) {
    const first = CACHE.keys().next().value;
    if (first !== undefined) CACHE.delete(first);
  }
  CACHE.set(k, v);
}

function corsHeaders(req: Request) {
  const origin = req.headers.get("origin") ?? "";
  const allow = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function json(req: Request, body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(req), "Content-Type": "application/json" },
  });
}

function sniffMime(b64: string): string {
  if (b64.startsWith("UklGR")) return "audio/wav";
  if (b64.startsWith("T2dnU")) return "audio/ogg";
  return "audio/mpeg";
}

function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

async function sha256Hex(s: string): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function qui(req: Request): Promise<string> {
  const ip = (req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "inconnu").split(",")[0].trim();
  return (await sha256Hex("diisoo-voix|" + ip)).slice(0, 24);
}

async function droitDeGenerer(personne: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("diisoo_voix_prendre", {
    p_qui: personne,
    p_max_perso: MAX_PAR_PERSONNE,
    p_max_total: MAX_TOTAL_JOUR,
  });
  if (error) {
    console.error("limite voix:", error.message);
    return true;
  }
  return data === true;
}

function hfHeaders(extra: Record<string, string> = {}) {
  const h: Record<string, string> = { ...extra };
  if (HF_TOKEN) h["Authorization"] = `Bearer ${HF_TOKEN}`;
  return h;
}

async function oolelOnce(text: string, prompt: unknown): Promise<Audio> {
  const start = await fetch(`${OOLEL_BASE}/gradio_api/call/${OOLEL_ENDPOINT}`, {
    method: "POST",
    headers: hfHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ data: [text, prompt, 0.3, 0.2, 0, 0.5] }),
    signal: AbortSignal.timeout(30000),
  });
  if (!start.ok) throw new Error(`oolel start ${start.status}`);
  const { event_id } = await start.json();
  if (!event_id) throw new Error("oolel sans event_id");
  const stream = await fetch(`${OOLEL_BASE}/gradio_api/call/${OOLEL_ENDPOINT}/${event_id}`, {
    headers: hfHeaders(),
    signal: AbortSignal.timeout(100000),
  });
  if (!stream.ok) throw new Error(`oolel stream ${stream.status}`);
  const raw = await stream.text();
  let result: unknown = null;
  for (const block of raw.split("\n\n")) {
    const lines = block.split("\n");
    const ev = lines.find((l) => l.startsWith("event:"))?.slice(6).trim();
    const dataLine = lines.find((l) => l.startsWith("data:"))?.slice(5).trim();
    if (ev === "error") throw new Error(`oolel error ${dataLine ?? ""}`);
    if (ev === "complete" && dataLine) {
      result = JSON.parse(dataLine);
      break;
    }
  }
  if (!Array.isArray(result) || !result[0]) throw new Error("oolel sans resultat");
  const f = result[0] as { url?: string; path?: string };
  const fileUrl = f.url ?? `${OOLEL_BASE}/gradio_api/file=${f.path}`;
  const audioRes = await fetch(fileUrl, { headers: hfHeaders(), signal: AbortSignal.timeout(30000) });
  if (!audioRes.ok) throw new Error(`oolel fichier ${audioRes.status}`);
  const bytes = new Uint8Array(await audioRes.arrayBuffer());
  if (!bytes.length) throw new Error("oolel audio vide");
  const b64 = toBase64(bytes);
  return { b64, mime: sniffMime(b64) };
}

async function oolelGenerate(text: string): Promise<Audio> {
  try {
    return await oolelOnce(text, OOLEL_PROMPT);
  } catch (e1) {
    console.error("oolel essai 1:", e1);
    await new Promise((r) => setTimeout(r, 1500));
    return await oolelOnce(text, null);
  }
}
async function soynadeOuOolel(text: string): Promise<Audio> {
  const key = Deno.env.get("SOYNADE_API_KEY") ?? "";
  if (key) {
    try {
      const r = await fetch("https://api.soynade.ai/v1/text-to-speech", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ text, language: "wo", reference_voice: "female-1", output_format: "wav" }),
        signal: AbortSignal.timeout(20000),
      });
      if (r.ok) {
        const bytes = new Uint8Array(await r.arrayBuffer());
        if (bytes.length > 2000) return { b64: toBase64(bytes), mime: "audio/wav" };
      } else {
        console.error("soynade v2:", r.status);
      }
    } catch (e) {
      console.error("soynade v2:", e);
    }
  }
  return await oolelGenerate(text);
}
async function getWolof(texteBrut: string, personne: string): Promise<Audio> {
  const text = nettoyerTexte(texteBrut);
  const hash = await sha256Hex(text);
  const anciens = text !== texteBrut ? [await sha256Hex(texteBrut)] : [];
  for (const h of [hash, ...anciens]) {
    const c = CACHE.get(`wo:${h}`);
    if (c) return c;
  }
  const { data, error } = await supabase
    .from(TABLE).select("hash, audio_base64, mime").in("hash", [hash, ...anciens]).limit(2);
  if (error) console.error("lecture base:", error.message);
  const lignes = (data ?? []) as { hash: string; audio_base64?: string; mime?: string }[];
  for (const h of [hash, ...anciens]) {
    const row = lignes.find((l) => l.hash === h);
    if (row && row.audio_base64) {
      const a = { b64: row.audio_base64, mime: row.mime || sniffMime(row.audio_base64) };
      cacheSet(`wo:${h}`, a);
      return a;
    }
  }
  let p = INFLIGHT.get(hash);
  if (!p) {
    if (!(await droitDeGenerer(personne))) throw new LimiteErreur("limite");
    p = (async () => {
      const audio = coupeWav(await soynadeOuOolel(text), text);
      const { error: upErr } = await supabase
        .from(TABLE)
        .upsert(
          { hash, texte: text, audio_base64: audio.b64, mime: audio.mime },
          { onConflict: "hash", ignoreDuplicates: true },
        );
      if (upErr) console.error("ecriture base:", upErr.message);
      cacheSet(`wo:${hash}`, audio);
      return audio;
    })().finally(() => INFLIGHT.delete(hash));
    INFLIGHT.set(hash, p);
  }
  return await p;
}

async function secMsGec(): Promise<string> {
  let ticks = Math.floor(Date.now() / 1000) + 11644473600;
  ticks -= ticks % 300;
  const str = `${BigInt(ticks) * 10000000n}${TRUSTED_TOKEN}`;
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

async function edgeTts(text: string): Promise<Uint8Array> {
  const gec = await secMsGec();
  const connId = crypto.randomUUID().replace(/-/g, "");
  const url =
    `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1` +
    `?TrustedClientToken=${TRUSTED_TOKEN}&Sec-MS-GEC=${gec}` +
    `&Sec-MS-GEC-Version=${GEC_VERSION}&ConnectionId=${connId}`;
  const major = CHROME.split(".")[0];

  return await new Promise<Uint8Array>((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    let done = false;
    // deno-lint-ignore no-explicit-any
    const ws: any = new (WS as any)(url, {
      headers: {
        "Origin": "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
        "User-Agent": `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36 Edg/${major}.0.0.0`,
        "Pragma": "no-cache",
        "Cache-Control": "no-cache",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
    ws.binaryType = "arraybuffer";

    const finish = (err?: Error) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { ws.close(); } catch (_e) { /* ignore */ }
      if (err) return reject(err);
      const total = chunks.reduce((n, c) => n + c.length, 0);
      if (!total) return reject(new Error("audio vide"));
      const out = new Uint8Array(total);
      let o = 0;
      for (const c of chunks) { out.set(c, o); o += c.length; }
      resolve(out);
    };
    const timer = setTimeout(() => finish(new Error("edge-tts timeout")), 15000);

    ws.on("unexpected-response", (_req: unknown, res: { statusCode?: number }) => {
      finish(new Error("edge-tts refuse par Microsoft, HTTP " + res.statusCode));
    });
    ws.on("error", (e: Error) => finish(new Error("edge-tts erreur: " + (e && e.message))));
    ws.on("open", () => {
      const ts = new Date().toISOString();
      ws.send(
        `X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
        `{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n`,
      );
      const ssml =
        `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>` +
        `<voice name='${EN_VOICE}'><prosody pitch='+0Hz' rate='+0%' volume='+0%'>${escapeXml(text)}</prosody></voice></speak>`;
      ws.send(
        `X-RequestId:${crypto.randomUUID().replace(/-/g, "")}\r\nContent-Type:application/ssml+xml\r\n` +
        `X-Timestamp:${ts}Z\r\nPath:ssml\r\n\r\n${ssml}`,
      );
    });
    ws.on("message", (data: unknown, isBinary: boolean) => {
      if (!isBinary) {
        if (String(data).includes("Path:turn.end")) finish();
        return;
      }
      // deno-lint-ignore no-explicit-any
      const d: any = data;
      const buf = d instanceof ArrayBuffer
        ? new Uint8Array(d)
        : new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
      if (buf.length < 2) return;
      const headerLen = (buf[0] << 8) | buf[1];
      const header = new TextDecoder().decode(buf.subarray(2, 2 + headerLen));
      if (header.includes("Path:audio")) chunks.push(buf.slice(2 + headerLen));
    });
    ws.on("close", () => finish());
  });
}

async function getEnglish(text: string): Promise<Audio> {
  const key = `en:${text}`;
  const cached = CACHE.get(key);
  if (cached) return cached;
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const a = { b64: toBase64(await edgeTts(text)), mime: "audio/mpeg" };
      cacheSet(key, a);
      return a;
    } catch (e) {
      lastErr = e;
      console.error("edge-tts essai " + (attempt + 1) + ":", e);
    }
  }
  throw lastErr;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });
  if (req.method !== "POST") return json(req, { error: "Methode non autorisee" }, 405);
  try {
    const body = await req.json().catch(() => ({}));
    const text = String(body.texte ?? body.text ?? "");
    const lang = String(body.lang ?? body.langue ?? "en").toLowerCase();
    const isWolof = ["wo", "wol", "wolof"].includes(lang);
    if (!text.trim()) return json(req, { error: "texte requis" }, 400);
    if (isWolof) {
      if (text.length > OOLEL_MAX_CHARS) return json(req, { error: "texte trop long" }, 413);
      const a = await getWolof(text, await qui(req));
      return json(req, { audio_base64: a.b64, mime: a.mime, lang: "wo" });
    }
    if (text.length > 1000) return json(req, { error: "texte trop long" }, 413);
    const a = await getEnglish(text.trim());
    return json(req, { audio_base64: a.b64, mime: a.mime, lang: "en" });
  } catch (e) {
    if (e instanceof LimiteErreur) return json(req, { error: "plafond jour" }, 429);
    console.error("voix error:", e);
    return json(req, { error: "Voix indisponible" }, 500);
  }
});
