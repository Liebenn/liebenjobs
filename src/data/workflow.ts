import type { Lang } from '../types';

export interface LeadWorkflowInput {
  name: string;
  email: string;
  company: string;
  budget_usd: number;
  message: string;
  urgent: boolean;
}

export interface LeadScoreResult {
  name: string;
  email: string;
  emailValid: boolean;
  company: string;
  budgetUsd: number;
  hasUrgency: boolean;
  score: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  route: 'ALERT_READY' | 'LOGGED_FOR_NURTURE';
  destination: string;
  latencyMs: number;
  breakdown: {
    base: number;
    email: number;
    budget: number;
    urgency: number;
    company: number;
  };
  summary: string;
  outputPayload: Record<string, unknown>;
}

export interface WorkflowPreset {
  id: string;
  label: Record<Lang, string>;
  input: LeadWorkflowInput;
}

export const WORKFLOW_PRESETS: WorkflowPreset[] = [
  {
    id: 'norte',
    label: {
      es: 'Estudio Norte · $800',
      en: 'Norte Studio · $800',
    },
    input: {
      name: 'Camila Herrera',
      email: 'hola@estudioproyectosnorte.example',
      company: 'Estudio Arquitectos Norte',
      budget_usd: 800,
      message: 'Necesitamos automatización urgente esta semana con presupuesto cerrado en USDC.',
      urgent: true,
    },
  },
  {
    id: 'pulse',
    label: {
      es: 'Agencia Pulse · $300',
      en: 'Pulse Agency · $300',
    },
    input: {
      name: 'Mateo Silva',
      email: 'equipo@pulsedigital.example',
      company: 'Agencia Pulse Digital',
      budget_usd: 300,
      message: 'Queremos explorar un flujo estándar para organizar cotizaciones en Sheets.',
      urgent: false,
    },
  },
  {
    id: 'noemail',
    label: {
      es: 'Sin correo · $0',
      en: 'No email · $0',
    },
    input: {
      name: 'Taller Central',
      email: '',
      company: 'N/A',
      budget_usd: 0,
      message: 'Solo dejamos comentario general sin datos de contacto.',
      urgent: false,
    },
  },
];

const URGENT_KEYWORDS = [
  'urgent',
  'urgente',
  'asap',
  'this week',
  'esta semana',
  'budget',
  'presupuesto',
  'crypto',
  'usdc',
  'usdt',
];

/**
 * Mirrors the exact deterministic logic inside the "Normalize & Score Lead"
 * Code node of `02-demo-automatizacion-n8n/lead-qualification-workflow.json`.
 */
export function scoreLead(input: LeadWorkflowInput, useMessageKeywords = false): LeadScoreResult {
  const name = (input.name || 'Sin nombre').trim() || 'Sin nombre';
  const email = (input.email || '').trim().toLowerCase();
  const company = (input.company || 'N/A').trim() || 'N/A';
  const message = (input.message || '').trim();
  const budgetUsd = Math.max(0, Number(input.budget_usd) || 0);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const keywordUrgent = URGENT_KEYWORDS.some((kw) => message.toLowerCase().includes(kw));
  const hasUrgency = useMessageKeywords
    ? Boolean(input.urgent || keywordUrgent)
    : Boolean(input.urgent);

  const base = 30;
  const emailPts = emailValid ? 20 : 0;
  const budgetPts = budgetUsd >= 500 ? 30 : budgetUsd >= 200 ? 15 : 0;
  const urgencyPts = hasUrgency ? 20 : 0;
  const companyPts = company !== 'N/A' ? 10 : 0;

  const score = Math.min(base + emailPts + budgetPts + urgencyPts + companyPts, 100);
  const priority: 'HIGH' | 'MEDIUM' | 'LOW' =
    score >= 70 ? 'HIGH' : score >= 45 ? 'MEDIUM' : 'LOW';
  const route: 'ALERT_READY' | 'LOGGED_FOR_NURTURE' =
    priority === 'HIGH' ? 'ALERT_READY' : 'LOGGED_FOR_NURTURE';

  const destination = priority === 'HIGH' ? '#alerts-sales-priority' : 'Leads_Standard_Queue';
  const latencyMs = 310 + (score % 9) * 14 + (priority === 'HIGH' ? 28 : 12);
  const summary = `${name} (${company}) | Budget: $${budgetUsd} | Score: ${score}/100 (${priority})`;

  const outputPayload =
    priority === 'HIGH'
      ? {
          channel: 'alerts-sales-priority',
          status: 'ALERT_READY',
          score: `${score}/100`,
          priority,
          action: 'Responder en < 15 min',
          summary,
        }
      : {
          crm_sheet: 'Leads_Standard_Queue',
          status: 'LOGGED_FOR_NURTURE',
          score: `${score}/100`,
          priority,
          email_valid: emailValid,
          budget_usd: budgetUsd,
        };

  return {
    name,
    email,
    emailValid,
    company,
    budgetUsd,
    hasUrgency,
    score,
    priority,
    route,
    destination,
    latencyMs,
    breakdown: {
      base,
      email: emailPts,
      budget: budgetPts,
      urgency: urgencyPts,
      company: companyPts,
    },
    summary,
    outputPayload,
  };
}

/**
 * Verbatim 5-node workflow from
 * `02-demo-automatizacion-n8n/lead-qualification-workflow.json`.
 */
export const N8N_WORKFLOW_JSON = {
  name: 'LiebenJobs Demo - AI Lead Qualification & Routing',
  nodes: [
    {
      parameters: {
        httpMethod: 'POST',
        path: 'lead-intake',
        responseMode: 'onReceived',
        responseData: 'allEntries',
        options: {},
      },
      id: 'node-webhook-intake',
      name: 'Webhook - Incoming Lead',
      type: 'n8n-nodes-base.webhook',
      typeVersion: 2,
      position: [220, 300],
    },
    {
      parameters: {
        jsCode:
          "const input = $input.first().json.body ?? $input.first().json;\n\nconst name = String(input.name || 'Sin nombre').trim();\nconst email = String(input.email || '').trim().toLowerCase();\nconst company = String(input.company || 'N/A').trim();\nconst message = String(input.message || '').trim();\nconst budget = Number(input.budget_usd || 0);\n\nconst emailValid = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email);\nconst urgentKeywords = ['urgent', 'urgente', 'asap', 'this week', 'esta semana', 'budget', 'presupuesto', 'crypto', 'usdc', 'usdt'];\nconst hasUrgency = urgentKeywords.some((kw) => message.toLowerCase().includes(kw));\n\nlet score = 30;\nif (emailValid) score += 20;\nif (budget >= 500) score += 30;\nelse if (budget >= 200) score += 15;\nif (hasUrgency) score += 20;\nif (company !== 'N/A') score += 10;\nscore = Math.min(score, 100);\n\nconst priority = score >= 70 ? 'HIGH' : score >= 45 ? 'MEDIUM' : 'LOW';\n\nreturn [{\n  json: {\n    received_at: new Date().toISOString(),\n    name,\n    email,\n    email_valid: emailValid,\n    company,\n    budget_usd: budget,\n    score,\n    priority,\n    summary: `${name} (${company}) | Budget: $${budget} | Score: ${score}/100 (${priority})`,\n    message\n  }\n}];",
      },
      id: 'node-normalize-score',
      name: 'Normalize & Score Lead',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [480, 300],
    },
    {
      parameters: {
        conditions: {
          options: {
            caseSensitive: true,
            leftValue: '',
            typeValidation: 'strict',
          },
          conditions: [
            {
              id: 'cond-high-priority',
              leftValue: '={{ $json.priority }}',
              rightValue: 'HIGH',
              operator: {
                type: 'string',
                operation: 'equals',
              },
            },
          ],
          combinator: 'and',
        },
        options: {},
      },
      id: 'node-if-priority',
      name: 'Is High Priority?',
      type: 'n8n-nodes-base.if',
      typeVersion: 2,
      position: [740, 300],
    },
    {
      parameters: {
        jsCode:
          "const lead = $input.first().json;\nreturn [{\n  json: {\n    channel: 'alerts-sales-priority',\n    status: 'ALERT_READY',\n    text: `🔥 LEAD PRIORITARIO (${lead.score}/100)\\nNombre: ${lead.name}\\nEmpresa: ${lead.company}\\nEmail: ${lead.email}\\nPresupuesto: $${lead.budget_usd}\\nMensaje: ${lead.message}\\n\\nAcción sugerida: responder en < 15 min.`\n  }\n}];",
      },
      id: 'node-format-alert',
      name: 'Format Priority Alert (Slack/Telegram)',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [1020, 180],
    },
    {
      parameters: {
        jsCode:
          "const lead = $input.first().json;\nreturn [{\n  json: {\n    crm_sheet: 'Leads_Standard_Queue',\n    status: 'LOGGED_FOR_NURTURE',\n    record: lead\n  }\n}];",
      },
      id: 'node-log-standard',
      name: 'Prepare CRM / Sheets Log',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [1020, 420],
    },
  ],
  connections: {
    'Webhook - Incoming Lead': {
      main: [
        [
          {
            node: 'Normalize & Score Lead',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'Normalize & Score Lead': {
      main: [
        [
          {
            node: 'Is High Priority?',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'Is High Priority?': {
      main: [
        [
          {
            node: 'Format Priority Alert (Slack/Telegram)',
            type: 'main',
            index: 0,
          },
        ],
        [
          {
            node: 'Prepare CRM / Sheets Log',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
  },
  active: false,
  settings: {
    executionOrder: 'v1',
  },
  tags: ['ag-smart', 'lead-gen', 'demo'],
};

export const N8N_WORKFLOW_JSON_STRING = JSON.stringify(N8N_WORKFLOW_JSON, null, 2);
