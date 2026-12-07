# Rural Hoops Pro — UFRPE 🏀

Plataforma PWA offline-first para gestão de treinos, frequência, scout tático, análise biomecânica por visão computacional, carga interna (sRPE/ACWR), notificações Web Push e assistente técnico com IA (Google Gemini) da equipe de basquetebol da **UFRPE (Recife)**.

- **Produção (Netlify):** https://ruralhoops.netlify.app
- **Versão atual:** `2.1.0` (Deploy `v20` — `03/12/2026`)

---

## Principais Módulos

| Módulo | Arquivo(s) | O que faz |
|---|---|---|
| **App Principal (PWA)** | `index.html`, `sw.js`, `manifest.json` | Gestão de elenco, chamada de treinos, check-in por QR Code com expiração/GPS, rachões/partidas, portal do atleta, relatórios, cofre de emergência LGPD e integração com WhatsApp. |
| **Segurança, Merge & Push** | `offline-sync-and-tools.js` | Hash SHA-256, sessão persistente, assinatura de QR Code, motor de merge offline↔online sem perda de dados, importador `.xlsx`/`.csv`, gerador de QR SVG e cliente Web Push (VAPID). |
| **Pro Lab & Quadra 2D/IA** | `pro-assistant.js` | Lousa tática 2D interativa (SkillCorner-style), homografia 3×3 câmera↔quadra, análise de vídeo com telestração e tagging, Four Factors (`eFG%`, `TOV%`, `ORB%`, `FTR`, `TS%`, `GmSc`), carga interna (`sRPE`/`ACWR`), wellness e convocações (RSVP). |
| **Analytics, Pose & Gemini IA** | `rural-analytics-and-ai.js` | Gráficos SVG offline de evolução e ACWR, histórico de campeonatos do Scout, metas individuais no portal do atleta, **Coach IA (Gemini 3.8 Flash)**, biomecânica real de arremesso com **MediaPipe Pose Landmarker** e geração de boletim/súmula em PDF. |
| **Rural Scout (Sub-PWA)** | `scout/` (`index.html`, `app.js`, `styles.css`, `sw.js`) | Coleta rápida de arremessos por zona, mapa de calor, rede de passes, box score e plano de treinos integrado ao app principal. |
| **Backend Serverless** | `netlify/functions/*.mts` | 4 Netlify Functions: `coach-ai` (Gemini), `push-subscribe` (Netlify Blobs), `push-broadcast` (Web Push) e `birthday-cron` (rotina diária às 08h00 de Recife / `0 11 * * *` UTC). |

---

## Estrutura do Projeto

```text
ruralhoops/
├── index.html                        # Interface principal, módulos core e cliente Firebase Firestore
├── offline-sync-and-tools.js         # SHA-256, LGPD helpers, merge offline-online, QR SVG e Web Push
├── pro-assistant.js                  # Pro Lab: lousa 2D, homografia CV, vídeo, Four Factors, ACWR e RSVP
├── rural-analytics-and-ai.js         # Gráficos SVG, Coach IA (Gemini), MediaPipe Pose e PDF
├── sw.js                             # Service Worker PWA principal (cache offline + Web Push)
├── manifest.json                     # Manifesto PWA principal
├── logo.png                          # Identidade visual
├── scout/                            # Subaplicação PWA Rural Scout
│   ├── index.html
│   ├── app.js
│   ├── styles.css
│   ├── sw.js
│   ├── icon.svg
│   └── manifest.webmanifest
├── netlify/
│   └── functions/
│       ├── coach-ai.mts              # Endpoint autenticado para análise tática via Gemini 3.8 Flash
│       ├── push-subscribe.mts        # Registro de assinaturas Web Push no Netlify Blobs
│       ├── push-broadcast.mts        # Envio de push autenticado pela comissão técnica
│       └── birthday-cron.mts         # Cron diário de aniversariantes (08h00 BRT)
├── build.mjs                         # Script de build e verificação de integridade para dist/
├── netlify.toml                      # Configuração de build, functions (esbuild) e cabeçalhos HTTP
├── firestore.rules                   # Regras alvo de segurança Firestore (LGPD)
├── package.json                      # Dependências das Netlify Functions
└── .env.example                      # Modelo de variáveis de ambiente
```

---

## Como Rodar Localmente

### Pré-requisitos
- **Node.js 20+** (testado com Node 26)
- **Netlify CLI** (`npm i -g netlify-cli`) — opcional, necessário apenas para testar as Netlify Functions localmente

### Passos

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Gere a pasta de publicação `dist/` (o script valida todos os arquivos críticos antes de montar o pacote):
   ```bash
   npm run build
   ```

3. **Prévia local segura (sem gravar no Firebase de produção):**
   ```bash
   npx serve dist
   ```
   > Por padrão, ao rodar em `localhost` ou `127.0.0.1`, o app ativa o **modo de prévia local** com 6 atletas fictícios (`LOCAL_PREVIEW_DEMO_ATHLETES`) e **bloqueia** escritas no Firebase de produção. Para conectar ao Firestore conscientemente em ambiente local, adicione `?cloud=1` na URL.

4. **Testando junto com as Netlify Functions:**
   - Copie `.env.example` para `.env` e preencha as variáveis locais.
   - Execute:
     ```bash
     netlify dev
     ```

---

## Variáveis de Ambiente (Netlify)

Configure em **Netlify → Site configuration → Environment variables** (nunca commite valores reais no repositório):

| Variável | Obrigatória para | Descrição |
|---|---|---|
| `STAFF_API_TOKEN` | `coach-ai`, `push-broadcast` | Hash SHA-256 (`rural_api_v1:<senha_comissao>`) validado no header `x-rural-staff-token` |
| `VAPID_PUBLIC_KEY` | Web Push | Chave pública VAPID |
| `VAPID_PRIVATE_KEY` | Web Push | Chave privada VAPID |
| `VAPID_SUBJECT` | Web Push | Contato VAPID (padrão: `mailto:ruralhoops@ufrpe.br`) |
| `GEMINI_API_KEY` | `coach-ai` | Opcional quando o **Netlify AI Gateway** está ativo |

---

## Segurança, Privacidade e LGPD (Diretrizes para Colaboradores)

- **Nunca versione backups reais** (`*LIVE_BACKUP*.json`, `.csv`, `.xlsx`) nem arquivos `.env`.
- O código-fonte não contém dados pessoais reais de atletas (RG, CPF, telefone ou data de nascimento); no ambiente local (`localhost`), o app carrega apenas atletas fictícios de demonstração.
- Utilize `firestore.rules` como referência para controle de acesso em produção (separação entre coleção operacional e cofre restrito à comissão técnica) e mantenha todas as credenciais sensíveis exclusivamente nas variáveis de ambiente do Netlify.
