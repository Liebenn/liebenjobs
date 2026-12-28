import { timingSafeEqual } from 'node:crypto';

interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface TelegramUser {
  username?: string;
  first_name?: string;
}

interface TelegramMessage {
  chat?: { id?: number | string };
  from?: TelegramUser;
  text?: string;
  web_app_data?: { data?: string };
}

interface TelegramUpdate {
  update_id?: number;
  message?: TelegramMessage;
}

const WEB_URL = 'https://liebenjobs.vercel.app';
const WEBAPP_KB_URL = `${WEB_URL}/?tma=1&launch=kb`;
const WEBAPP_SCOPE_URL = `${WEB_URL}/?tma=1&launch=inline#alcance`;
const WEBAPP_DEMOS_URL = `${WEB_URL}/?tma=1&launch=inline#demos`;
const CHANNEL_URL = 'https://t.me/+Ph0c_iIrvVViNmEx';
const GITHUB_URL = 'https://github.com/Liebenn/liebenjobs';
const CONTACT_EMAIL = 'liebenchamusca200@gmail.com';
const CONTACT_TG = '@Amygdalae';

const HELP_TEXT = [
  '👋 *LiebenJobs — Web, Automatización n8n e IA a precio fijo*',
  '',
  'Pulsa *Abrir LiebenJobs App* abajo para usar el cotizador interactivo, probar la demo 3D de n8n y enviarme tu brief directo sin salir de Telegram.',
  '',
  'O usa estos comandos:',
  '• /precios — Servicios y tarifas fijas (incluye Bot + Mini App)',
  '• /demo — Probar demos interactivas en vivo',
  '• /canal — Canal con demos y casos públicos',
  '• /brief — Plantilla rápida para pedir cotización',
  '• /contacto — Email, Telegram y web',
  '• /app — Mostrar botón de la Mini App',
  '',
  `🌐 Web: ${WEB_URL}`,
].join('\n');

const PRICES_TEXT = [
  '💼 *Servicios a precio fijo (sin mensualidad obligatoria)*',
  '',
  '1. *Landing Page 72 h* — `$250` (1 pág.) / `$450` (multi-sección)',
  '2. *Automatización n8n + IA* — `$350` (estándar) / `$750` (multi-canal)',
  '3. *Scraping y Leads B2B* — `$120` (250 filas) / `$280` (1,000 + script)',
  '4. *Auditoría SEO Técnica* — `$150` (informe) / `$280` (informe + arreglos)',
  '5. *Bot Telegram 24/7 + Mini App* — `$350` (base) / `$500` (con n8n + alertas)',
  '',
  '💳 *Pagos aceptados:* USDC / USDT (LaborX escrow, Request Finance o wallet directa) y transferencia USD/EUR vía Bitwage.',
  '',
  'Usa el botón de abajo para calcular tu alcance exacto dentro de Telegram.',
].join('\n');

const CHANNEL_TEXT = [
  '📣 *Canal oficial de portafolio LiebenJobs*',
  '',
  'Ahí tienes las demos reales (n8n + IA, scraping B2B, Bot + Mini App 24/7) y la tabla de precios fijos fijada.',
  '',
  `Entrar al canal: ${CHANNEL_URL}`,
].join('\n');

const DEMO_TEXT = [
  '🧪 *Demos interactivas reales*',
  '',
  `• *Web + tablero 3D n8n + constructor de alcance:* ${WEB_URL}`,
  `• *Código fuente y workflows públicos:* ${GITHUB_URL}`,
  '',
  'Todo lo que ves (flujo n8n de 5 nodos, CSV limpio y script Python) se puede adaptar a tu negocio en 48–96 h.',
].join('\n');

const BRIEF_TEXT = [
  '📝 *Envía tu brief desde la Mini App o en texto*',
  '',
  'La forma más rápida es pulsar *Abrir LiebenJobs App*, marcar tus entregables y tocar *Enviar al bot*.',
  '',
  'Si prefieres escribirlo aquí:',
  '• Servicio: (Landing / n8n / Scraping / SEO)',
  '• Objetivo: (qué quieres lograr)',
  '• Plazo deseado:',
  '• Pago preferido: (USDC/USDT o transferencia Bitwage)',
  '',
  `En cuanto lo envíes, me llega directo y te respondo desde ${CONTACT_TG}.`,
].join('\n');

const CONTACT_TEXT = [
  '📬 *Contacto directo LiebenJobs*',
  '',
  `• Telegram: ${CONTACT_TG}`,
  `• Email: ${CONTACT_EMAIL}`,
  `• Web: ${WEB_URL}`,
  `• GitHub: ${GITHUB_URL}`,
].join('\n');

const APP_KEYBOARD = {
  keyboard: [
    [{ text: 'Abrir LiebenJobs App', web_app: { url: WEBAPP_KB_URL } }],
    [{ text: '/precios' }, { text: '/demo' }, { text: '/canal' }],
  ],
  resize_keyboard: true,
  is_persistent: true,
};

function sanitizeSource(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
}

function buildAppKeyboard(source?: string): Record<string, unknown> {
  const clean = source ? sanitizeSource(source) : '';
  const url = clean ? `${WEBAPP_KB_URL}&src=${encodeURIComponent(clean)}` : WEBAPP_KB_URL;
  return {
    keyboard: [
      [{ text: 'Abrir LiebenJobs App', web_app: { url } }],
      [{ text: '/precios' }, { text: '/demo' }, { text: '/canal' }],
    ],
    resize_keyboard: true,
    is_persistent: true,
  };
}

const CHANNEL_INLINE = {
  inline_keyboard: [[{ text: 'Abrir canal LiebenJobs', url: CHANNEL_URL }]],
};

const SCOPE_INLINE = {
  inline_keyboard: [[{ text: 'Abrir cotizador interactivo', web_app: { url: WEBAPP_SCOPE_URL } }]],
};

const DEMO_INLINE = {
  inline_keyboard: [
    [{ text: 'Probar demos en Mini App', web_app: { url: WEBAPP_DEMOS_URL } }],
    [{ text: 'Ver código en GitHub', url: GITHUB_URL }],
  ],
};

const RAIL_LABELS: Record<string, string> = {
  escrow: 'LaborX Escrow (USDC/USDT)',
  request: 'Request Finance (USDC/USDT)',
  bitwage: 'Bitwage (USD/EUR bancario)',
};

function secretMatches(providedRaw: string | string[] | undefined, expected: string): boolean {
  const provided = Array.isArray(providedRaw) ? providedRaw[0] : providedRaw;
  if (!provided || !expected) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function sendMessage(
  token: string,
  chatId: number | string,
  text: string,
  options: { parseMode?: 'Markdown' | null; replyMarkup?: Record<string, unknown> } = {},
): Promise<void> {
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text,
    disable_web_page_preview: true,
  };
  if (options.parseMode !== null) {
    payload.parse_mode = options.parseMode ?? 'Markdown';
  }
  if (options.replyMarkup) {
    payload.reply_markup = options.replyMarkup;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok && payload.parse_mode) {
    // Fallback cleanly to plain text if Telegram rejects Markdown characters
    delete payload.parse_mode;
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  }
}

function formatSender(msg: TelegramMessage): string {
  const user = msg.from ?? {};
  if (typeof user.username === 'string' && user.username.trim()) {
    return `@${user.username.trim().slice(0, 60)}`;
  }
  if (typeof user.first_name === 'string' && user.first_name.trim()) {
    return user.first_name.trim().slice(0, 60);
  }
  return 'Sin nombre';
}

async function handleWebAppData(
  token: string,
  ownerChatId: string,
  chatId: number | string,
  msg: TelegramMessage,
): Promise<void> {
  const raw = String(msg.web_app_data?.data ?? '').slice(0, 4096);
  const username = formatSender(msg);

  let parsed: Record<string, unknown> | null = null;
  try {
    const candidate = JSON.parse(raw) as unknown;
    if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
      const obj = candidate as Record<string, unknown>;
      if (obj.type === 'liebenjobs_brief') parsed = obj;
    }
  } catch {
    parsed = null;
  }

  if (!parsed) {
    await sendMessage(
      token,
      chatId,
      `✅ Datos recibidos desde la Mini App. Te responderé pronto desde ${CONTACT_TG}.`,
      { parseMode: null, replyMarkup: APP_KEYBOARD },
    );
    if (ownerChatId && String(chatId) !== ownerChatId) {
      await sendMessage(
        token,
        ownerChatId,
        `🔔 Payload recibido de ${username} (chat_id=${chatId}):\n${raw.slice(0, 1200)}`,
        { parseMode: null },
      );
    }
    return;
  }

  const total = typeof parsed.totalUsd === 'number' || typeof parsed.totalUsd === 'string'
    ? String(parsed.totalUsd).slice(0, 20)
    : '0';
  const days = typeof parsed.estimatedDays === 'number' || typeof parsed.estimatedDays === 'string'
    ? Number(parsed.estimatedDays) || 0
    : 0;
  const mode = parsed.mode === 'monthly' ? 'Plan mensual' : 'Proyecto a precio fijo';
  const railKey = String(parsed.paymentRail ?? 'escrow');
  const rail = RAIL_LABELS[railKey] ?? railKey.slice(0, 60);
  const itemsText = Array.isArray(parsed.deliverables)
    ? parsed.deliverables
        .slice(0, 8)
        .map((item) => `• ${String(item).slice(0, 120)}`)
        .join('\n')
    : '';
  const goal = String(parsed.goal ?? '').trim().slice(0, 300);
  const source = typeof parsed.source === 'string' ? sanitizeSource(parsed.source) : '';

  const confirmLines = [
    '✅ Brief recibido desde LiebenJobs Mini App',
    '',
    `Modalidad: ${mode}`,
    `Total estimado: $${total} USD`,
  ];
  if (days > 0) confirmLines.push(`Plazo estimado: ${days} días`);
  confirmLines.push(`Pago preferido: ${rail}`);
  if (itemsText) confirmLines.push('', 'Entregables:', itemsText);
  if (goal) confirmLines.push('', `Objetivo: ${goal}`);
  confirmLines.push('', `Te responderé pronto desde ${CONTACT_TG} o por correo (${CONTACT_EMAIL}).`);

  await sendMessage(token, chatId, confirmLines.join('\n'), {
    parseMode: null,
    replyMarkup: APP_KEYBOARD,
  });

  if (ownerChatId && String(chatId) !== ownerChatId) {
    const alertLines = [
      '🔔 NUEVO BRIEF (Mini App)',
      `De: ${username} (chat_id=${chatId})`,
      ...(source ? [`Origen: ${source}`] : []),
      `Modalidad: ${mode}`,
      `Total: $${total} USD | Plazo: ${days} días`,
      `Pago: ${rail}`,
    ];
    if (itemsText) alertLines.push('', 'Entregables:', itemsText);
    if (goal) alertLines.push('', `Objetivo: ${goal}`);
    await sendMessage(token, ownerChatId, alertLines.join('\n'), { parseMode: null });
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    res.status(200).json({ ok: true, service: 'liebenjobs-telegram-webhook' });
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    res.status(405).json({ ok: false, error: 'method_not_allowed' });
    return;
  }

  const webhookSecret = (process.env.TELEGRAM_WEBHOOK_SECRET ?? '').trim();
  if (!secretMatches(req.headers['x-telegram-bot-api-secret-token'], webhookSecret)) {
    res.status(401).json({ ok: false, error: 'unauthorized' });
    return;
  }

  const token = (process.env.TELEGRAM_BOT_TOKEN ?? '').trim();
  const ownerChatId = (process.env.OWNER_CHAT_ID ?? '').trim();
  if (!token) {
    res.status(500).json({ ok: false, error: 'missing_bot_token' });
    return;
  }

  let update: TelegramUpdate;
  try {
    update =
      typeof req.body === 'string'
        ? (JSON.parse(req.body) as TelegramUpdate)
        : ((req.body ?? {}) as TelegramUpdate);
  } catch {
    res.status(200).json({ ok: true });
    return;
  }

  const msg = update?.message;
  const chatId = msg?.chat?.id;
  if (!msg || chatId === undefined || chatId === null) {
    res.status(200).json({ ok: true });
    return;
  }

  try {
    if (msg.web_app_data) {
      await handleWebAppData(token, ownerChatId, chatId, msg);
      res.status(200).json({ ok: true });
      return;
    }

    const text = (msg.text ?? '').trim();
    if (!text) {
      res.status(200).json({ ok: true });
      return;
    }

    const parts = text.split(/\s+/);
    const cmd = parts[0].split('@')[0].toLowerCase();
    const startArg = cmd === '/start' && parts[1] ? sanitizeSource(parts[1]) : '';

    if (cmd === '/start' || cmd === '/help' || cmd === '/app') {
      await sendMessage(token, chatId, HELP_TEXT, {
        replyMarkup: buildAppKeyboard(startArg),
      });
      if (startArg && ownerChatId && String(chatId) !== ownerChatId) {
        const username = formatSender(msg);
        await sendMessage(
          token,
          ownerChatId,
          `📍 Nueva visita en @LiebenJobs_bot\nOrigen: ${startArg}\nDe: ${username} (chat_id=${chatId})`,
          { parseMode: null },
        );
      }
    } else if (cmd === '/precios' || cmd === '/prices') {
      await sendMessage(token, chatId, PRICES_TEXT, { replyMarkup: SCOPE_INLINE });
    } else if (cmd === '/demo' || cmd === '/demos') {
      await sendMessage(token, chatId, DEMO_TEXT, { replyMarkup: DEMO_INLINE });
    } else if (cmd === '/canal' || cmd === '/channel') {
      await sendMessage(token, chatId, CHANNEL_TEXT, { replyMarkup: CHANNEL_INLINE });
    } else if (cmd === '/brief') {
      await sendMessage(token, chatId, BRIEF_TEXT, { replyMarkup: SCOPE_INLINE });
    } else if (cmd === '/contacto' || cmd === '/contact') {
      await sendMessage(token, chatId, CONTACT_TEXT, { replyMarkup: APP_KEYBOARD });
    } else if (cmd === '/myid') {
      await sendMessage(token, chatId, `Tu Chat ID es: ${chatId}`, { parseMode: null });
    } else {
      const username = formatSender(msg);
      await sendMessage(
        token,
        chatId,
        `✅ Recibido. Te responderé pronto desde ${CONTACT_TG} o por correo (${CONTACT_EMAIL}).`,
        { parseMode: null, replyMarkup: APP_KEYBOARD },
      );
      if (ownerChatId && String(chatId) !== ownerChatId) {
        await sendMessage(
          token,
          ownerChatId,
          `🔔 Nuevo lead en LiebenJobs Bot\nDe: ${username} (chat_id=${chatId})\n\nMensaje:\n${text.slice(0, 2000)}`,
          { parseMode: null },
        );
      }
    }
  } catch {
    // Always ACK Telegram so transient delivery issues don't cause retry storms
  }

  res.status(200).json({ ok: true });
}
