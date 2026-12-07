import type { Config } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import webpush from "web-push";

interface AthleteBirthday {
  name: string;
  birthDate: string;
  status?: string;
}

const FIRESTORE_DOC_URL =
  "https://firestore.googleapis.com/v1/projects/rural-hoops/databases/(default)/documents/app_data/rural_pro_state";

async function fetchLiveBirthdaysFromFirestore(): Promise<AthleteBirthday[]> {
  try {
    const resp = await fetch(FIRESTORE_DOC_URL, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000)
    });
    if (!resp.ok) {
      console.warn(`Firestore REST returned HTTP ${resp.status}`);
      return [];
    }
    const doc = (await resp.json()) as {
      fields?: {
        athletes?: {
          arrayValue?: {
            values?: Array<{
              mapValue?: {
                fields?: Record<string, { stringValue?: string }>;
              };
            }>;
          };
        };
      };
    };

    const rawValues = doc?.fields?.athletes?.arrayValue?.values || [];
    const list: AthleteBirthday[] = [];
    for (const entry of rawValues) {
      const f = entry?.mapValue?.fields;
      if (!f) continue;
      const name = String(f.name?.stringValue || "").trim();
      const birthDate = String(f.birthDate?.stringValue || "").trim();
      const status = String(f.status?.stringValue || "Ativo").trim();
      if (!name || !birthDate || status === "Abandono") continue;
      list.push({ name, birthDate, status });
    }
    return list;
  } catch (err) {
    console.error("Failed to fetch live athletes from Firestore:", err);
    return [];
  }
}

function daysUntilBirthday(isoDate: string, nowRecife: Date): number | null {
  const m = String(isoDate || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const month = Number(m[2]) - 1;
  const day = Number(m[3]);
  const today = new Date(
    Date.UTC(nowRecife.getUTCFullYear(), nowRecife.getUTCMonth(), nowRecife.getUTCDate())
  );
  let next = new Date(Date.UTC(today.getUTCFullYear(), month, day));
  if (next.getTime() < today.getTime()) {
    next = new Date(Date.UTC(today.getUTCFullYear() + 1, month, day));
  }
  return Math.round((next.getTime() - today.getTime()) / 86400000);
}

export default async (_req: Request) => {
  const publicKey = Netlify.env.get("VAPID_PUBLIC_KEY");
  const privateKey = Netlify.env.get("VAPID_PRIVATE_KEY");
  const subject = Netlify.env.get("VAPID_SUBJECT") || "mailto:ruralhoops@ufrpe.br";

  if (!publicKey || !privateKey) {
    console.log("VAPID keys not configured yet; skipping scheduled birthday push.");
    return;
  }

  const athletes = await fetchLiveBirthdaysFromFirestore();
  if (!athletes.length) {
    console.log("Nenhum atleta com data de nascimento encontrado no Firestore.");
    return;
  }

  // Horário de Recife (UTC-3)
  const nowRecife = new Date(Date.now() - 3 * 3600 * 1000);
  const upcoming = athletes
    .map((a) => ({ ...a, days: daysUntilBirthday(a.birthDate, nowRecife) }))
    .filter((a) => a.days !== null && a.days >= 0 && a.days <= 7)
    .sort((a, b) => (a.days ?? 99) - (b.days ?? 99));

  if (!upcoming.length) {
    console.log(`Verificados ${athletes.length} atletas vivos no Firestore: nenhum aniversariante nos próximos 7 dias.`);
    return;
  }

  const todayList = upcoming.filter((a) => a.days === 0);
  const title = todayList.length
    ? "🥳 Hoje é Aniversário no Rural Hoops!"
    : "🎂 Semana de Aniversariantes · Rural Hoops UFRPE";

  const summary = upcoming
    .map((a) => {
      const shortName = a.name.split(" ").slice(0, 2).join(" ");
      const [, mm, dd] = a.birthDate.split("-");
      return a.days === 0
        ? `🥳 ${shortName} (HOJE!)`
        : `🎂 ${shortName} (em ${a.days}d · ${dd}/${mm})`;
    })
    .join(" • ");

  webpush.setVapidDetails(subject, publicKey, privateKey);
  const payload = JSON.stringify({
    title,
    body: `Elenco UFRPE: ${summary}`,
    tag: `bday_cron_${nowRecife.toISOString().slice(0, 10)}`
  });

  const store = getStore("rural-hoops-push-subs");
  const { blobs } = await store.list();
  let sent = 0;
  let removed = 0;

  await Promise.allSettled(
    blobs.map(async (item) => {
      const rec = (await store.get(item.key, { type: "json" })) as {
        subscription?: webpush.PushSubscription;
      } | null;
      if (!rec?.subscription) return;
      try {
        await webpush.sendNotification(rec.subscription, payload);
        sent++;
      } catch (err: any) {
        if (err?.statusCode === 404 || err?.statusCode === 410) {
          await store.delete(item.key);
          removed++;
        }
      }
    })
  );

  console.log(
    `Birthday cron (Firestore live: ${athletes.length} atletas): ${sent} push(es) enviados, ${removed} removidos, ${upcoming.length} aniversariante(s).`
  );
};

// Executa todos os dias às 08h00 de Recife/Brasília (UTC-3 => 11:00 UTC)
export const config: Config = {
  schedule: "0 11 * * *"
};
