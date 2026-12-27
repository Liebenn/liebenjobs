import type { Lang } from '../types';

export type EmailStatus = 'valid_format' | 'missing_or_invalid';

export interface LeadRow {
  id: string;
  company: string;
  category: Record<Lang, string>;
  city: string;
  domain: string;
  website: string;
  email: string;
  email_status: EmailStatus;
  notes: Record<Lang, string>;
  source: 'csv_original' | 'sample_extra';
}

/**
 * First 5 rows come verbatim from `03-demo-scraping-leads/sample_leads_output.csv`.
 * Remaining 3 rows are coherent `.example` sample records for realistic filtering.
 */
export const SAMPLE_LEADS: LeadRow[] = [
  {
    id: 'lead-1',
    company: 'Clínica Dental Sol',
    category: { es: 'Salud / Dental', en: 'Health / Dental' },
    city: 'Madrid',
    domain: 'clinicadentalsol.example',
    website: 'https://clinicadentalsol.example/',
    email: 'contacto@clinicadentalsol.example',
    email_status: 'valid_format',
    notes: {
      es: 'Sin formulario rápido de reserva móvil',
      en: 'Missing quick mobile booking form',
    },
    source: 'csv_original',
  },
  {
    id: 'lead-2',
    company: 'Estudio Arquitectos Norte',
    category: { es: 'Arquitectura', en: 'Architecture' },
    city: 'Ciudad de México',
    domain: 'estudioproyectosnorte.example',
    website: 'https://estudioproyectosnorte.example/',
    email: 'hola@estudioproyectosnorte.example',
    email_status: 'valid_format',
    notes: {
      es: 'Buen candidato para automatización de cotizaciones',
      en: 'Strong fit for automated quote routing',
    },
    source: 'csv_original',
  },
  {
    id: 'lead-3',
    company: 'Inmobiliaria Costa Verde',
    category: { es: 'Bienes Raíces', en: 'Real Estate' },
    city: 'Bogotá',
    domain: 'costaverde-inmo.example',
    website: 'http://costaverde-inmo.example/',
    email: 'ventas@costaverde-inmo.example',
    email_status: 'valid_format',
    notes: {
      es: 'Web sin HTTPS: oportunidad de rediseño y SEO',
      en: 'No HTTPS: redesign and technical SEO opportunity',
    },
    source: 'csv_original',
  },
  {
    id: 'lead-4',
    company: 'Agencia Pulse Digital',
    category: { es: 'Marketing', en: 'Marketing' },
    city: 'Buenos Aires',
    domain: 'pulsedigital.example',
    website: 'https://pulsedigital.example/',
    email: 'equipo@pulsedigital.example',
    email_status: 'valid_format',
    notes: {
      es: 'Alto potencial para partner de automatización n8n',
      en: 'High potential for n8n automation retainer',
    },
    source: 'csv_original',
  },
  {
    id: 'lead-5',
    company: 'Taller Mecánico Central',
    category: { es: 'Servicios Locales', en: 'Local Services' },
    city: 'Valencia',
    domain: 'tallercentral.example',
    website: 'https://tallercentral.example/',
    email: '',
    email_status: 'missing_or_invalid',
    notes: {
      es: 'Sin email público visible: requiere contacto web',
      en: 'No public email found: requires web form outreach',
    },
    source: 'csv_original',
  },
  {
    id: 'lead-6',
    company: 'Logística Andina Express',
    category: { es: 'Logística B2B', en: 'B2B Logistics' },
    city: 'Lima',
    domain: 'andinaexpress.example',
    website: 'https://andinaexpress.example/',
    email: 'operaciones@andinaexpress.example',
    email_status: 'valid_format',
    notes: {
      es: 'Cotizaciones aún por PDF manual en correo',
      en: 'Quotes still handled via manual email PDFs',
    },
    source: 'sample_extra',
  },
  {
    id: 'lead-7',
    company: 'Estudio Contable Prisma',
    category: { es: 'Finanzas / Contabilidad', en: 'Finance / Accounting' },
    city: 'Santiago',
    domain: 'prismacontable.example',
    website: 'https://prismacontable.example/',
    email: 'contacto@prismacontable.example',
    email_status: 'valid_format',
    notes: {
      es: 'Sitio sin meta descripciones ni datos estructurados',
      en: 'Missing meta descriptions and structured schema',
    },
    source: 'sample_extra',
  },
  {
    id: 'lead-8',
    company: 'Ferretería Industrial Sur',
    category: { es: 'Distribución', en: 'Wholesale' },
    city: 'Monterrey',
    domain: 'ferresur.example',
    website: 'https://ferresur.example/',
    email: '',
    email_status: 'missing_or_invalid',
    notes: {
      es: 'Email detectado descartado por sufijo .png en HTML',
      en: 'Detected string discarded for .png suffix in HTML',
    },
    source: 'sample_extra',
  },
];

export const LEAD_SCRAPER_PYTHON_SNIPPET = `def normalize_domain(url: str) -> str:
    raw = (url or "").strip()
    if not raw:
        return ""
    if not raw.startswith(("http://", "https://")):
        raw = "https://" + raw
    parsed = urllib.parse.urlparse(raw)
    return parsed.netloc.lower().removeprefix("www.")


def is_valid_email(email: str) -> bool:
    clean = (email or "").strip().lower()
    if not clean:
        return False
    if any(ext in clean for ext in (".png", ".jpg", ".jpeg", ".svg", ".webp")):
        return False
    return bool(EMAIL_RE.fullmatch(clean))


def clean_and_deduplicate(rows: Iterable[dict[str, str]]) -> tuple[list[dict[str, str]], int]:
    seen_keys: set[tuple[str, str]] = set()
    cleaned: list[dict[str, str]] = []
    removed = 0

    for row in rows:
        company = (row.get("company") or "").strip()
        category = (row.get("category") or "").strip()
        city = (row.get("city") or "").strip()
        website = (row.get("website") or "").strip()
        domain = normalize_domain(website)
        email = (row.get("email") or "").strip().lower()
        notes = (row.get("notes") or "").strip()

        email_status = "valid_format" if is_valid_email(email) else "missing_or_invalid"
        if email_status != "valid_format":
            email = ""

        dedup_key = (domain or company.lower(), email or company.lower())
        if dedup_key in seen_keys:
            removed += 1
            continue
        seen_keys.add(dedup_key)

        cleaned.append({
            "company": company,
            "category": category,
            "city": city,
            "domain": domain,
            "website": website,
            "email": email,
            "email_status": email_status,
            "notes": notes,
        })

    return cleaned, removed`;
