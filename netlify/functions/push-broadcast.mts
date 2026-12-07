import type { Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";
import webpush from "web-push";

function verifyStaffToken(req: Request): boolean {
  const expected = Netlify.env.get("STAFF_API_TOKEN") || "";
  if (!expected) return false;
  const provided = String(req.headers.get("x-rural-staff-token") || "").trim();
  if (!provided || provided.length !== expected.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
  } catch {
    return false;
  }
}

export default async (req: Request, _context: Context) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  if (!verifyStaffToken(req)) {
    return Response.json(
      { ok: false, error: "Unauthorized: staff token required." },
      { status: 401 }
    );
  }

  const publicKey = Netlify.env.get("VAPID_PUBLIC_KEY");
  const privateKey = Netlify.env.get("VAPID_PRIVATE_KEY");
  const subject = Netlify.env.get("VAPID_SUBJECT") || "mailto:ruralhoops@ufrpe.br";

  if (!publicKey || !privateKey) {
    return Response.json(
      {
        ok: false,
        reason: "Configure VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY in Netlify environment variables."
      },
      { status: 503 }
    );
  }

  try {
    webpush.setVapidDetails(subject, publicKey, privateKey);
    const bodyJson = (await req.json().catch(() => ({}))) as {
      title?: string;
      body?: string;
      category?: string;
    };

    const title = String(bodyJson.title || "🏀 Rural Hoops UFRPE").trim().slice(0, 120);
    const body = String(bodyJson.body || "Nova atualização da Comissão Técnica disponível.")
      .trim()
      .slice(0, 400);
    const category = String(bodyJson.category || "update")
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 32);

    const payload = JSON.stringify({
      title,
      body,
      tag: `rural_${category || "update"}`
    });

    const store = getStore("rural-hoops-push-subs");
    const { blobs } = await store.list();
    let sent = 0;
    let removed = 0;

    await Promise.allSettled(
      blobs.map(async (item) => {
        const record = (await store.get(item.key, { type: "json" })) as {
          subscription?: webpush.PushSubscription;
        } | null;
        if (!record?.subscription) return;
        try {
          await webpush.sendNotification(record.subscription, payload);
          sent++;
        } catch (err: any) {
          if (err?.statusCode === 404 || err?.statusCode === 410) {
            await store.delete(item.key);
            removed++;
          }
        }
      })
    );

    return Response.json({ ok: true, sent, removed, totalSubscribers: blobs.length });
  } catch (err) {
    return Response.json({ error: "Broadcast failed", detail: String(err) }, { status: 500 });
  }
};
