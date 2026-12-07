import type { Context } from "@netlify/functions";
import crypto from "node:crypto";
import { GoogleGenAI } from "@google/genai";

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
      { ok: false, error: "Unauthorized: somente a Comissão Técnica pode chamar o Coach IA." },
      { status: 401 }
    );
  }

  if (!process.env.GEMINI_API_KEY && !process.env.GOOGLE_GEMINI_BASE_URL) {
    return Response.json(
      { ok: false, fallback: true, reason: "Netlify AI Gateway indisponível neste ambiente." },
      { status: 503 }
    );
  }

  try {
    const payload = (await req.json().catch(() => ({}))) as {
      mode?: string;
      focusQuestion?: string;
      snapshot?: Record<string, unknown>;
    };

    const mode = String(payload.mode || "report").slice(0, 32);
    const focusQuestion = String(payload.focusQuestion || "").trim().slice(0, 300);
    // Serializa resumo já anonimizado (zero RG/CPF/telefone)
    const snapshotText = JSON.stringify(payload.snapshot || {}).slice(0, 12000);

    const systemInstruction = `Você é o Analista Tático e Fisiologista Sênior do Rural Hoops (equipe universitária de basquete da UFRPE - Recife, liderada pelo Prof. Ricardo Lima).
Analise EXCLUSIVAMENTE os dados reais fornecidos no JSON abaixo — nunca invente números, atletas ou jogos que não estejam no JSON.
Se houver poucos dados em algum bloco (ex.: 0 jogos registrados ainda), diga isso com transparência e baseie o diagnóstico nos dados reais presentes (frequência, treinos, zonas de arremesso, ACWR/sRPE, wellness).
Responda SEMPRE em português do Brasil, de forma objetiva e aplicável na beira da quadra.
Retorne APENAS um JSON válido (sem markdown fora do JSON) no formato:
{
  "headline": "Frase curta de impacto técnico (máx 90 caracteres)",
  "diagnosis": "Resumo objetivo de 2 a 3 frases sobre o momento atual da equipe",
  "tacticalAdjustments": ["Ajuste 1 objetivo", "Ajuste 2 objetivo", "Ajuste 3 objetivo"],
  "drills": [
    { "name": "Nome do exercício", "duration": "10 min", "goal": "Objetivo direto ligado aos dados" },
    { "name": "Nome do exercício 2", "duration": "12 min", "goal": "Objetivo direto ligado aos dados" }
  ],
  "athleteFocus": ["Observação prática de 1 linha sobre um atleta ou grupo específico"],
  "whatsappSummary": "Mensagem curta (até 5 linhas) pronta para enviar no grupo da comissão técnica"
}`;

    const userPrompt = `Modo solicitado: ${mode}
${focusQuestion ? `Pergunta específica da comissão: ${focusQuestion}\n` : ""}Dados atuais do Rural Hoops UFRPE (anonimizados):
${snapshotText}`;

    const ai = new GoogleGenAI({});
    const modelName = "gemini-3.8-flash";
    const result = await ai.models.generateContent({
      model: modelName,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.35
      }
    });

    const rawText = String(result.text || "").trim();
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) parsed = JSON.parse(jsonMatch[0]);
    }

    if (!parsed) {
      return Response.json(
        { ok: false, fallback: true, reason: "Resposta fora do formato JSON." },
        { status: 502 }
      );
    }

    return Response.json({
      ok: true,
      model: modelName,
      generatedAt: new Date().toISOString(),
      analysis: parsed
    });
  } catch (err) {
    console.error("Coach AI Gateway error:", err);
    return Response.json(
      { ok: false, fallback: true, reason: String(err).slice(0, 200) },
      { status: 500 }
    );
  }
};
