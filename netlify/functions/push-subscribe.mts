import type { Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";

export default async (req: Request, _context: Context) => {
  const vapidPublicKey = Netlify.env.get("VAPID_PUBLIC_KEY") || "";

  if (req.method === "GET") {
    return Response.json({
      configured: Boolean(vapidPublicKey),
      vapidPublicKey: vapidPublicKey || null
    });
  }

  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const body = await req.json();
    const subscription = body?.subscription;
    if (!subscription || !subscription.endpoint) {
      return Response.json({ error: "Invalid PushSubscription" }, { status: 400 });
    }

    const key = String(body?.deviceId || subscription.endpoint)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 96);

    const store = getStore("rural-hoops-push-subs");
    await store.setJSON(key, {
      subscription,
      role: String(body?.role || "member"),
      updatedAt: new Date().toISOString()
    });

    return Response.json({ ok: true, key });
  } catch (err) {
    return Response.json(
      { error: "Failed to save subscription", detail: String(err) },
      { status: 500 }
    );
  }
};
