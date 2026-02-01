s: RegExp[] = [];

  try {
	      const file = Bun.file(FILTER_FILE);
	          if (!(await file.exists())) {
			        console.warn("filter file not found, using empty rules");
				      filterCache = [];
				            return filterCache;
					        }

						    const text = await file.text();
						        for (const line of text.split("\n")) {
								      const trimmed = line.trim();
								            if (!trimmed) continue;

									          const obj = JSON.parse(trimmed) as FilterRule;
										        rules.push(new RegExp(obj.pattern, obj.flags ?? ""));
											    }
											      } catch (e) {
												          console.error("failed to load filter rules", e);
													    }

													      filterCache = rules;
													        console.log(`loaded ${rules.length} regex filter rules`);
														  return rules;
														  }


														  type LineWebhook = {
															    events: Array<{
																        type: "message" | string;
																	    replyToken?: string;
																	        messageimport crypto from "crypto";

/**
 * Required env vars (set in Zeabur -> Variables):
 * - LINE_CHANNEL_SECRET
 * - LINE_CHANNEL_ACCESS_TOKEN
 */

const LINE_CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET;
const LINE_CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN;

if (!LINE_CHANNEL_SECRET) throw new Error("Missing env: LINE_CHANNEL_SECRET");
if (!LINE_CHANNEL_ACCESS_TOKEN) throw new Error("Missing env: LINE_CHANNEL_ACCESS_TOKEN");

type FilterRule = {
  name: string;
  pattern: string;
  flags?: string;
};

const FILTER_FILE = "./track_parameters.jsonl";

// in-memory cache (per container)
let filterCache: RegExp[] | null = null;

async function loadRegexFilters(): Promise<RegExp[]> {
  if (filterCache) return filterCache;

  const rule?: { type: "text" | string; text?: string };
  }>;
};

function verifyLineSignature(rawBody: string, signatureHeader: string | null): boolean {
  if (!signatureHeader) return false;

  const hmac = crypto
    .createHmac("sha256", LINE_CHANNEL_SECRET!)
    .update(rawBody)
    .digest("base64");

  const a = Buffer.from(hmac);
  const b = Buffer.from(signatureHeader);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function cleanUrl(raw: string): Promise<string | null> {
  const trimmed = raw.trim();
  const token = trimmed.split(/\s+/)[0];

  if (!/^https?:\/\//i.test(token)) return null;

  let url: URL;
  try {
    url = new URL(token);
  } catch {
    return null;
  }

  // 1) 原本的 utm_* key-based 清理（保留）
  const keysToDelete: string[] = [];
  url.searchParams.forEach((_v, key) => {
    if (key.toLowerCase().startsWith("utm_")) keysToDelete.push(key);
  });
  keysToDelete.forEach((k) => url.searchParams.delete(k));

  let result = url.toString();

  // 2) regex-based cleanup (from local file)
  const filters = await loadRegexFilters();
  for (const re of filters) {
    result = result.replace(re, "$1").replace(/[?&]$/, "");
  }

  return result;
}


async function lineReply(replyToken: string, text: string): Promise<void> {
  console.log('reply with ', text);
  const resp = await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      replyToken,
      messages: [{ type: "text", text }],
    }),
  });

  console.log(resp);

  if (!resp.ok) {
    const body = await resp.text().catch(() => "");
    throw new Error(`LINE reply failed: ${resp.status} ${resp.statusText} ${body}`);
  }
}

// Zeabur provides PORT; Bun recommends Bun.env.PORT. :contentReference[oaicite:2]{index=2}
const port = Number(Bun.env.PORT ?? process.env.PORT ?? 3000);

const server = Bun.serve({
  port,
  async fetch(req: Request) {
    const u = new URL(req.url);

    if (req.method === "GET" && u.pathname === "/healthz") {
      return new Response("ok", { status: 200 });
    }

    // LINE webhook endpoint
    if (req.method === "POST" && u.pathname === "/line/webhook") {
      console.log(req);
      const signature = req.headers.get("x-line-signature");
      const rawBody = await req.text(); // must be raw body for signature verify
      console.log(rawBody);
      if (!verifyLineSignature(rawBody, signature)) {
        console.log('bad signature');
        return new Response(JSON.stringify({ ok: false, error: "Invalid signature" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }

      let payload: LineWebhook;
      try {
        payload = JSON.parse(rawBody);
      } catch {
        return new Response(JSON.stringify({ ok: false, error: "Invalid JSON" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }

      const jobs: Promise<void>[] = [];

      for (const e of payload.events ?? []) {
        if (e.type !== "message") continue;
        if (!e.replyToken) continue;
        if (e.message?.type !== "text") continue;

        const text = e.message.text ?? "";
        const cleaned = await cleanUrl(text);

        jobs.push(
          lineReply(
            e.replyToken,
            cleaned ??
              "請貼上以 http:// 或 https:// 開頭的網址，我會幫你移除 utm_* 追蹤參數。"
          )
        );
      }

      await Promise.allSettled(jobs);

      // LINE expects 200 OK
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log(`Listening on http://0.0.0.0:${server.port}`);

