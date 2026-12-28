import type { Lang, MonthlyPlanId, PaymentRailKey, ServiceId } from '../types';

interface ServiceContent {
  title: string;
  tagline: string;
  turnaround: string;
  baseLabel: string;
  proLabel: string;
  baseDesc: string;
  proDesc: string;
  deliverables: string[];
}

interface MonthlyContent {
  title: string;
  subtitle: string;
  badge: string;
  bullets: string[];
}

interface ShowcaseContent {
  id: 'n8n' | 'scraping' | 'landing';
  serviceId: ServiceId;
  tag: string;
  title: string;
  problem: string;
  priceSummary: string;
  turnaround: string;
  bullets: string[];
  cta: string;
  toggleA: string;
  toggleB: string;
}

export interface SiteContent {
  metaTitle: string;
  nav: {
    showcases: string;
    scope: string;
    console: string;
    payments: string;
    briefLabel: string;
    openMenu: string;
    closeMenu: string;
    langLabel: string;
    mainAria: string;
    mobileAria: string;
  };
  hero: {
    eyebrow: string;
    headlineLead: string;
    headlineMuted: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    facts: { label: string; value: string }[];
    boardHeader: string;
    nodesCount: string;
    demoNote: string;
    nodes: {
      webhook: { title: string; sub: string };
      score: { title: string; sub: string };
      alert: { title: string; sub: string };
      crm: { title: string; sub: string };
    };
    dock: {
      presetsLabel: string;
      budgetLabel: string;
      emailLabel: string;
      emailPlaceholder: string;
      urgentLabel: string;
      runBtn: string;
      runningBtn: string;
      validPill: string;
      invalidPill: string;
      traceLabel: string;
      latencyLabel: string;
      routeAlert: string;
      routeCrm: string;
      breakdownTitle: string;
      breakdownBase: string;
      breakdownEmail: string;
      breakdownBudget: string;
      breakdownUrgency: string;
      breakdownCompany: string;
      breakdownHint: string;
    };
  };
  showcases: {
    eyebrow: string;
    titleLead: string;
    titleMuted: string;
    subtitle: string;
    demoBadge: string;
    items: ShowcaseContent[];
    n8nViz: {
      ifLabel: string;
      alertSub: string;
      crmSub: string;
      leadHigh: string;
      leadStd: string;
    };
    scrapingViz: {
      rawTitle: string;
      cleanTitle: string;
      removedLabel: string;
      keptLabel: string;
      validLabel: string;
      dupTag: string;
      upperTag: string;
      dupShort: string;
    };
    landingViz: {
      day1: string;
      day2: string;
      day3: string;
      checks: string[];
      desktopLabel: string;
      mobileLabel: string;
      day1Blocks: string[];
      day2Tokens: string[];
      day3Checks: string[];
    };
  };
  scope: {
    eyebrow: string;
    titleLead: string;
    titleMuted: string;
    subtitle: string;
    modeProject: string;
    modeMonthly: string;
    perMonth: string;
    includedLabel: string;
    selectedLabel: string;
    summaryTitle: string;
    totalLabel: string;
    turnaroundLabel: string;
    daysUnit: string;
    paymentRailLabel: string;
    goalLabel: string;
    goalPlaceholder: string;
    previewLabel: string;
    copyBtn: string;
    downloadBtn: string;
    emptyTitle: string;
    emptyHint: string;
    rails: Record<PaymentRailKey, string>;
    services: Record<ServiceId, ServiceContent>;
    monthlyPlans: Record<MonthlyPlanId, MonthlyContent>;
    noLockIn: string;
    activeToggleAdd: string;
    activeToggleRemove: string;
  };
  console: {
    eyebrow: string;
    titleLead: string;
    titleMuted: string;
    subtitle: string;
    tabCsv: string;
    tabJson: string;
    tabPython: string;
    searchPlaceholder: string;
    filterAll: string;
    filterValid: string;
    filterMissing: string;
    downloadCsv: string;
    copyJson: string;
    downloadJson: string;
    copyPython: string;
    formatJsCode: string;
    rawJsCode: string;
    resetFilters: string;
    emptySearch: string;
    rowsShown: string;
    duplicatesRemoved: string;
    jsonBadge: string;
    pythonBadge: string;
    honestNote: string;
    columns: {
      company: string;
      category: string;
      city: string;
      email: string;
      status: string;
      notes: string;
    };
    statusValid: string;
    statusMissing: string;
  };
  process: {
    eyebrow: string;
    titleLead: string;
    titleMuted: string;
    steps: { num: string; title: string; timing: string; desc: string }[];
  };
  payments: {
    eyebrow: string;
    titleLead: string;
    titleMuted: string;
    subtitle: string;
    stablecoins: {
      title: string;
      badge: string;
      desc: string;
      rows: { label: string; value: string }[];
    };
    bank: {
      title: string;
      badge: string;
      desc: string;
      rows: { label: string; value: string }[];
    };
  };
  faq: {
    eyebrow: string;
    titleLead: string;
    titleMuted: string;
    subtitle: string;
    items: { q: string; a: string }[];
  };
  closing: {
    eyebrow: string;
    titleLead: string;
    titleMuted: string;
    scopePrefix: string;
    emptyScope: string;
    copyBtn: string;
    downloadBtn: string;
    adjustBtn: string;
    footerNote: string;
    columns: {
      services: string;
      demos: string;
      rails: string;
      info: string;
    };
    serviceLinks: {
      landing: string;
      n8n: string;
      scraping: string;
      seo: string;
      bot: string;
    };
    workflowFilename: string;
    copyright: string;
  };
  toasts: {
    flowExecuted: (score: number, priority: string, dest: string) => string;
    serviceAdded: (name: string) => string;
    briefCopied: string;
    briefCopyFail: string;
    briefDownloaded: string;
    csvDownloaded: (count: number) => string;
    jsonCopied: string;
    jsonDownloaded: string;
    pythonCopied: string;
  };
}

export const CONTENT: Record<Lang, SiteContent> = {
  es: {
    metaTitle: 'LiebenJobs | Automatización n8n, web y datos B2B a precio fijo',
    nav: {
      showcases: 'Demos',
      scope: 'Alcance',
      console: 'Archivos',
      payments: 'Pagos',
      briefLabel: 'Brief',
      openMenu: 'Abrir menú',
      closeMenu: 'Cerrar menú',
      langLabel: 'Cambiar idioma',
      mainAria: 'Navegación principal',
      mobileAria: 'Navegación móvil',
    },
    hero: {
      eyebrow: 'Entregables técnicos · 48 a 96 h',
      headlineLead: 'Automatización n8n, web y datos B2B.',
      headlineMuted: 'A precio cerrado y sin vueltas.',
      subtitle:
        'LiebenJobs construye y documenta sistemas listos para producción en 48 a 96 horas. Cierras el alcance antes de empezar y pagas en USDC/USDT con escrow o por factura bancaria.',
      primaryCta: 'Configurar alcance',
      secondaryCta: 'Ejecutar flujo demo',
      facts: [
        { label: 'Plazo', value: '48 a 96 h' },
        { label: 'Revisiones', value: '2 rondas' },
        { label: 'Cobro', value: 'USDC · ACH' },
      ],
      boardHeader: 'lead-qualification-workflow.json',
      nodesCount: '5 nodos',
      demoNote: 'Demo interactiva · JSON real',
      nodes: {
        webhook: { title: 'Webhook Intake', sub: 'POST /lead-intake' },
        score: { title: 'AI Scoring', sub: 'Normalize & Score Lead' },
        alert: { title: 'Priority Alert', sub: 'Slack/TG · >= 70' },
        crm: { title: 'CRM / Sheets Queue', sub: 'Sheets · < 70' },
      },
      dock: {
        presetsLabel: 'Casos de prueba',
        budgetLabel: 'Presupuesto USD',
        emailLabel: 'Correo',
        emailPlaceholder: 'lead@empresa.example',
        urgentLabel: 'Urgente',
        runBtn: 'Ejecutar',
        runningBtn: 'Ejecutando...',
        validPill: 'VALID',
        invalidPill: 'INVALID',
        traceLabel: 'Traza',
        latencyLabel: 'Latencia sim.',
        routeAlert: 'Alerta prioritaria inmediata',
        routeCrm: 'Registro en cola CRM',
        breakdownTitle: 'Desglose del score',
        breakdownBase: 'Base',
        breakdownEmail: 'Email válido',
        breakdownBudget: 'Presupuesto',
        breakdownUrgency: 'Urgencia',
        breakdownCompany: 'Empresa',
        breakdownHint: 'Clic para desglose',
      },
    },
    showcases: {
      eyebrow: 'Arquitectura real',
      titleLead: 'Tres entregables listos para revisar.',
      titleMuted: 'Sin clientes inventados ni capturas de relleno.',
      subtitle:
        'Cada bloque refleja archivos reales del repositorio LiebenJobs. Prueba los controles internos o añade el entregable directo a tu alcance.',
      demoBadge: 'Demostración técnica',
      items: [
        {
          id: 'n8n',
          serviceId: 'n8n',
          tag: 'n8n + IA',
          title: 'Lead Routing Engine',
          problem:
            'Los prospectos calientes se enfrían cuando alguien tarda horas en revisar formularios y copiar datos a mano.',
          priceSummary: '$350 Base · $750 Multi-canal',
          turnaround: '4 días',
          bullets: [
            'JSON importable de 5 nodos (Webhook, Code, IF y 2 salidas)',
            'Reglas explícitas de puntuación: email, presupuesto, urgencia y empresa',
            'Guía de instalación y prueba con datos de muestra',
          ],
          cta: 'Añadir n8n al alcance',
          toggleA: 'Lead $800',
          toggleB: 'Lead $250',
        },
        {
          id: 'scraping',
          serviceId: 'scraping',
          tag: 'Python stdlib',
          title: 'B2B Data Hygiene Pipeline',
          problem:
            'Las listas crudas mezclan duplicados, dominios mal escritos y falsos correos terminados en .png o .svg.',
          priceSummary: '$120 (250 filas) · $280 (1,000 + script)',
          turnaround: '48 h',
          bullets: [
            'Normalización de dominios con normalize_domain() sin dependencias externas',
            'Descarte automático de duplicados y extensiones de imagen en email',
            'Exportación CSV UTF-8 lista para Sheets, Excel o CRM',
          ],
          cta: 'Añadir Scraping al alcance',
          toggleA: 'Entrada cruda',
          toggleB: 'CSV limpio',
        },
        {
          id: 'landing',
          serviceId: 'landing',
          tag: 'React + SEO',
          title: 'Editorial Web Conversion Build',
          problem:
            'Una plantilla plana o lenta no explica qué vendes en tres segundos ni guía al visitante al contacto.',
          priceSummary: '$250 Base · $450 Pro',
          turnaround: '72 h',
          bullets: [
            'Jerarquía editorial responsive adaptada a escritorio (1440px) y móvil (390px)',
            'Meta tags, Open Graph, semántica H1 a H3 y carga rápida',
            '2 rondas de revisión incluidas y código listo para Vercel o Netlify',
          ],
          cta: 'Añadir Landing al alcance',
          toggleA: 'Vista 1440px',
          toggleB: 'Vista 390px',
        },
      ],
      n8nViz: {
        ifLabel: 'IF score >= 70',
        alertSub: '#alerts-sales-priority',
        crmSub: 'Leads_Standard_Queue',
        leadHigh: 'Estudio Norte · $800 · urgente',
        leadStd: 'Agencia Pulse · $250 · estándar',
      },
      scrapingViz: {
        rawTitle: '6 filas crudas',
        cleanTitle: '5 filas únicas',
        removedLabel: 'duplicado eliminado',
        keptLabel: 'registros limpios',
        validLabel: 'valid_format',
        dupTag: 'DUPLICADO',
        upperTag: 'MAYÚS',
        dupShort: '1 dup',
      },
      landingViz: {
        day1: 'Día 1: Arquitectura y copy',
        day2: 'Día 2: UI y responsive',
        day3: 'Día 3: SEO técnico y deploy',
        checks: ['H1 a H3', 'Open Graph', 'Touch 44px'],
        desktopLabel: '1440px',
        mobileLabel: '390px',
        day1Blocks: ['Hero bitono', 'Prueba técnica', 'Alcance', 'CTA final'],
        day2Tokens: ['#070a0d', '#2dd4bf', 'Sora', 'DM Sans'],
        day3Checks: ['meta description', 'og:title / og:type', 'JSON-LD Service', 'sitemap / robots'],
      },
    },
    scope: {
      eyebrow: 'Constructor de alcance',
      titleLead: 'Arma tu alcance a precio fijo.',
      titleMuted: 'O trabaja con capacidad mensual.',
      subtitle:
        'Combina entregables, cambia de nivel y obtén tu brief en texto plano al instante. Sin formularios que vendan tus datos.',
      modeProject: 'Proyecto a medida',
      modeMonthly: 'Partner mensual',
      perMonth: '/ mes',
      includedLabel: 'Incluye',
      selectedLabel: 'En alcance',
      summaryTitle: 'Resumen y brief en vivo',
      totalLabel: 'Total estimado',
      turnaroundLabel: 'Plazo estimado',
      daysUnit: 'días',
      paymentRailLabel: 'Riel de pago preferido',
      goalLabel: 'Objetivo breve (opcional)',
      goalPlaceholder: 'Ej. Conectar formulario Tally con alertas en Slack esta semana',
      previewLabel: 'Vista previa del brief',
      copyBtn: 'Copiar brief',
      downloadBtn: 'Descargar .txt',
      emptyTitle: 'Sin entregables seleccionados',
      emptyHint: 'Activa al menos un servicio a la izquierda para calcular el precio y generar el brief.',
      rails: {
        escrow: 'LaborX (USDC o USDT con escrow)',
        request: 'Request Finance (Factura USDC/USDT)',
        bitwage: 'Bitwage (Transferencia bancaria ACH/SEPA)',
      },
      services: {
        landing: {
          title: 'Landing Page 72 h',
          tagline: 'Página enfocada en conversión con código limpio y SEO base.',
          turnaround: '3 días',
          baseLabel: 'Base (1 pág.)',
          proLabel: 'Pro (Multi)',
          baseDesc: 'Una página completa responsive con formulario y despliegue listo.',
          proDesc: 'Multi-sección avanzada, animaciones sutiles y analítica conectada.',
          deliverables: [
            'Diseño responsive adaptado a escritorio y móvil',
            'Estructura de copy enfocada en contacto o registro',
            'Meta tags, Open Graph y semántica HTML limpia',
            '2 rondas de revisión incluidas',
          ],
        },
        n8n: {
          title: 'Automatización n8n + IA',
          tagline: 'Captura, validación, scoring y enrutamiento de leads sin trabajo manual.',
          turnaround: '4 días',
          baseLabel: 'Estándar',
          proLabel: 'Multi-canal',
          baseDesc: 'Un flujo completo con scoring IA, registro en Sheets y alerta.',
          proDesc: 'Integraciones CRM, múltiples canales de alerta y manejo de errores.',
          deliverables: [
            'Archivo JSON importable y documentado en n8n',
            'Limpieza, validación de correo y puntaje automático',
            'Salida a Sheets/Notion/CRM y alertas Slack o Telegram',
            'Guía de instalación y prueba real de extremo a extremo',
          ],
        },
        scraping: {
          title: 'Scraping y Leads B2B',
          tagline: 'Base estructurada de prospectos públicos, deduplicada y lista para CRM.',
          turnaround: '48 h',
          baseLabel: '250 filas',
          proLabel: '1,000 + Script',
          baseDesc: 'Hasta 250 registros limpios en CSV y Google Sheets.',
          proDesc: 'Hasta 1,000 registros más el script Python reutilizable.',
          deliverables: [
            'Normalización de dominios y deduplicación automática',
            'Validación básica de formato de correo (sin .png/.svg)',
            'Entrega en CSV UTF-8 con resumen de cobertura',
            'Datos públicos de tu nicho y ciudad objetivo',
          ],
        },
        seo: {
          title: 'Auditoría SEO Técnica',
          tagline: 'Diagnóstico priorizado de indexación, velocidad y estructura.',
          turnaround: '3 días',
          baseLabel: 'Informe',
          proLabel: 'Informe + Fix',
          baseDesc: 'Auditoría técnica completa con checklist priorizado en PDF/MD.',
          proDesc: 'Auditoría más implementación directa de arreglos rápidos.',
          deliverables: [
            'Revisión de títulos, metas, H1 a H3, sitemap y robots.txt',
            'Diagnóstico de velocidad, móvil y enlaces rotos',
            'Comparativa breve de 2 competidores directos',
            'Plan de acción priorizado (Alto, Medio, Bajo)',
          ],
        },
        bot: {
          title: 'Bot Telegram 24/7 + Mini App',
          tagline: 'Catálogo, cotizador interactivo y alertas de leads en Vercel sin servidor propio.',
          turnaround: '3 días',
          baseLabel: 'Bot 24/7',
          proLabel: 'Bot + Mini App',
          baseDesc: 'Bot con comandos, webhook firmado y alertas instantáneas en tu Telegram.',
          proDesc: 'Incluye Mini App personalizada + conexión a n8n, Sheets o CRM.',
          deliverables: [
            'Webhook serverless 24/7 gratis en Vercel (sin PC encendida)',
            'Menú, comandos, captura de briefs y alertas directas',
            'Mini App adaptada a tu marca con envío directo al bot',
            'Secretos cifrados en entorno y guía de uso en mano',
          ],
        },
      },
      monthlyPlans: {
        maintenance: {
          title: 'Mantenimiento n8n & Data',
          subtitle: 'Operación tranquila de tus flujos activos y listas B2B cada mes.',
          badge: 'Sin permanencia',
          bullets: [
            'Hasta 3 flujos n8n monitoreados y corregidos ante cambios de API',
            'Actualización mensual de hasta 500 leads B2B limpios',
            'Soporte asíncrono directo por canal compartido',
            'Cancela o pausa al cerrar cualquier ciclo mensual',
          ],
        },
        execution: {
          title: 'Club de Ejecución',
          subtitle: 'Capacidad continua para landing pages, n8n, scraping y SEO.',
          badge: 'Cola prioritaria',
          bullets: [
            '1 solicitud activa a la vez en tablero compartido',
            'Entregas parciales o completas cada 48 a 72 horas',
            'Incluye automatizaciones n8n, ajustes web, CSV y auditorías',
            'Pago flexible en USDC/USDT o factura bancaria vía Bitwage',
          ],
        },
      },
      noLockIn: 'Sin permanencia ni contratos largos.',
      activeToggleAdd: 'Añadir',
      activeToggleRemove: 'Quitar',
    },
    console: {
      eyebrow: 'Inspección de entregables',
      titleLead: 'Revisa los archivos reales.',
      titleMuted: 'Filtra, ordena y descarga sin registrarte.',
      subtitle:
        'Explora la salida CSV de ejemplo, el flujo JSON importable de 5 nodos en n8n y el núcleo de limpieza en Python stdlib.',
      tabCsv: 'sample_leads_output.csv',
      tabJson: 'lead-qualification-workflow.json',
      tabPython: 'lead_scraper.py',
      searchPlaceholder: 'Buscar empresa, ciudad o correo...',
      filterAll: 'Todos',
      filterValid: 'Válidos',
      filterMissing: 'Sin email',
      downloadCsv: 'Descargar .csv',
      copyJson: 'Copiar JSON',
      downloadJson: 'Descargar .json',
      copyPython: 'Copiar Python',
      formatJsCode: 'Formatear jsCode',
      rawJsCode: 'Ver JSON crudo',
      resetFilters: 'Restablecer filtros',
      emptySearch: 'Ningún registro coincide con tu filtro actual.',
      rowsShown: 'Mostrando',
      duplicatesRemoved: '2 duplicados eliminados en limpieza previa',
      jsonBadge: '5 nodos · importable en n8n v1',
      pythonBadge: 'Python stdlib · sin dependencias externas',
      honestNote:
        'Demo interactiva · Datos de muestra (.example) y archivos reales del repositorio LiebenJobs.',
      columns: {
        company: 'Empresa',
        category: 'Categoría',
        city: 'Ciudad',
        email: 'Correo',
        status: 'Estado',
        notes: 'Notas',
      },
      statusValid: 'VALID',
      statusMissing: 'MISSING',
    },
    process: {
      eyebrow: 'Cómo trabajamos',
      titleLead: 'Cuatro pasos asíncronos.',
      titleMuted: 'Sin llamadas eternas ni sorpresas en el precio.',
      steps: [
        {
          num: '01',
          title: 'Alcance cerrado',
          timing: 'Día 0',
          desc: 'Envías el brief generado aquí. Confirmamos entregables, precio exacto y fecha de entrega por escrito.',
        },
        {
          num: '02',
          title: 'Escrow o factura',
          timing: 'Inicio',
          desc: 'Proteges el pago en LaborX (USDC/USDT), Request Finance o transferencia ACH/SEPA vía Bitwage.',
        },
        {
          num: '03',
          title: 'Avance visible',
          timing: '24 a 48 h',
          desc: 'Compartimos enlace de prueba, CSV parcial o captura de ejecución real antes de cerrar la entrega.',
        },
        {
          num: '04',
          title: 'Entrega + 2 rondas',
          timing: '48 a 96 h',
          desc: 'Recibes código, JSON o base limpia con documentación breve y 2 rondas de ajuste incluidas.',
        },
      ],
    },
    payments: {
      eyebrow: 'Rieles de cobro',
      titleLead: 'Cobra y contrata sin fricción.',
      titleMuted: 'Stablecoins con escrow o factura bancaria tradicional.',
      subtitle:
        'Elegimos dos caminos simples y verificables para clientes globales, España y Latinoamérica.',
      stablecoins: {
        title: 'Stablecoins (USDC / USDT)',
        badge: 'Escrow opcional',
        desc: 'Ideal para equipos remotos y proyectos internacionales que prefieren liquidación rápida sin comisiones bancarias altas.',
        rows: [
          { label: 'Redes', value: 'Solana, Polygon, Arbitrum, Base' },
          { label: 'Escrow', value: 'LaborX, Wallet directa' },
          { label: 'Factura cripto', value: 'Request Finance' },
          { label: 'Acreditación', value: 'Inmediata tras liberación' },
        ],
      },
      bank: {
        title: 'Transferencia bancaria (USD / EUR)',
        badge: 'Factura comercial',
        desc: 'Pensado para empresas que necesitan pagar desde cuenta bancaria corporativa y recibir factura PDF formal.',
        rows: [
          { label: 'Rieles', value: 'ACH (USD) y SEPA (EUR)' },
          { label: 'Procesador', value: 'Bitwage' },
          { label: 'Documento', value: 'Factura comercial en PDF' },
          { label: 'Moneda', value: 'USD o EUR' },
        ],
      },
    },
    faq: {
      eyebrow: 'Preguntas frecuentes',
      titleLead: 'Respuestas claras.',
      titleMuted: 'Antes de mover un dólar.',
      subtitle:
        'Todo lo que conviene saber sobre plazos, propiedad del código, datos de muestra y reembolsos o ajustes.',
      items: [
        {
          q: '¿Los datos de la tabla CSV y del simulador son clientes reales?',
          a: 'No. Son datos ficticios con dominios .example creados para demostrar la limpieza real de lead_scraper.py y la lógica exacta del flujo JSON de 5 nodos en n8n. Nunca publicamos datos privados ni clientes inventados.',
        },
        {
          q: '¿Me entregan el código fuente y los archivos importables?',
          a: 'Sí. Recibes el proyecto web listo para desplegar en tu repositorio, el archivo JSON de n8n para tu propia instancia, o el CSV UTF-8 junto con el script Python cuando eliges el nivel Pro.',
        },
        {
          q: '¿Cómo funciona el pago con escrow?',
          a: 'Si usas LaborX, los fondos en USDC/USDT quedan en custodia en smart contract hasta que revisas la entrega y apruebas el hito. También podemos facturar directamente con Request Finance (wallet a wallet) o transferencia ACH/SEPA vía Bitwage.',
        },
        {
          q: '¿Qué cubren las 2 rondas de revisión?',
          a: 'Ajustes de texto, orden de secciones, mapeo de campos o pequeñas correcciones dentro del alcance acordado. Cualquier funcionalidad nueva se cotiza aparte antes de tocar código.',
        },
        {
          q: '¿En qué idioma trabajamos y qué horario manejan?',
          a: 'Trabajamos en español e inglés de forma asíncrona (mensajes escritos, Loom breve o documento compartido) para avanzar sin depender de reuniones en zonas horarias distintas.',
        },
      ],
    },
    closing: {
      eyebrow: 'Siguiente paso',
      titleLead: 'Alcance definido en un minuto.',
      titleMuted: 'Entrega lista en días, no en meses.',
      scopePrefix: 'Tu alcance actual:',
      emptyScope: 'Aún no seleccionas entregables en el constructor.',
      copyBtn: 'Copiar brief',
      downloadBtn: 'Descargar .txt',
      adjustBtn: 'Ajustar alcance',
      footerNote:
        'Todo el simulador, el constructor de brief y las descargas se ejecutan localmente en tu navegador sin enviar datos a terceros.',
      columns: {
        services: 'Servicios',
        demos: 'Archivos demo',
        rails: 'Cobro',
        info: 'Secciones',
      },
      serviceLinks: {
        landing: 'Landing Page 72 h',
        n8n: 'Automatización n8n + IA',
        scraping: 'Scraping B2B',
        seo: 'Auditoría SEO Técnica',
        bot: 'Bot Telegram + Mini App',
      },
      workflowFilename: 'lead-qualification-workflow.json',
      copyright: '© 2026 LiebenJobs.',
    },
    toasts: {
      flowExecuted: (score, priority, dest) =>
        `Flujo ejecutado: ${score}/100 (${priority}) hacia ${dest}`,
      serviceAdded: (name) => `${name} añadido a tu alcance`,
      briefCopied: 'Brief copiado al portapapeles',
      briefCopyFail: 'No se pudo copiar automáticamente. Descarga el .txt.',
      briefDownloaded: 'Brief descargado (.txt)',
      csvDownloaded: (count) => `CSV descargado (${count} filas UTF-8)`,
      jsonCopied: 'JSON de 5 nodos copiado',
      jsonDownloaded: 'Workflow n8n descargado (.json)',
      pythonCopied: 'Snippet de lead_scraper.py copiado',
    },
  },
  en: {
    metaTitle: 'LiebenJobs | n8n automation, web, and B2B data at fixed prices',
    nav: {
      showcases: 'Demos',
      scope: 'Scope',
      console: 'Files',
      payments: 'Payments',
      briefLabel: 'Brief',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      langLabel: 'Switch language',
      mainAria: 'Main navigation',
      mobileAria: 'Mobile navigation',
    },
    hero: {
      eyebrow: 'Technical deliverables · 48 to 96h',
      headlineLead: 'n8n automation, web, and B2B data.',
      headlineMuted: 'Fixed price, shipped in days.',
      subtitle:
        'LiebenJobs builds and documents production-ready deliverables in 48 to 96 hours. Lock scope upfront and pay in USDC/USDT via escrow or bank invoice.',
      primaryCta: 'Build your scope',
      secondaryCta: 'Run demo workflow',
      facts: [
        { label: 'Turnaround', value: '48 to 96h' },
        { label: 'Revisions', value: '2 rounds' },
        { label: 'Payment', value: 'USDC · ACH' },
      ],
      boardHeader: 'lead-qualification-workflow.json',
      nodesCount: '5 nodes',
      demoNote: 'Interactive demo · Real JSON',
      nodes: {
        webhook: { title: 'Webhook Intake', sub: 'POST /lead-intake' },
        score: { title: 'AI Scoring', sub: 'Normalize & Score Lead' },
        alert: { title: 'Priority Alert', sub: 'Slack/TG · >= 70' },
        crm: { title: 'CRM / Sheets Queue', sub: 'Sheets · < 70' },
      },
      dock: {
        presetsLabel: 'Test cases',
        budgetLabel: 'Budget USD',
        emailLabel: 'Email',
        emailPlaceholder: 'lead@company.example',
        urgentLabel: 'Urgent',
        runBtn: 'Run',
        runningBtn: 'Running...',
        validPill: 'VALID',
        invalidPill: 'INVALID',
        traceLabel: 'Trace',
        latencyLabel: 'Sim. latency',
        routeAlert: 'Immediate priority alert',
        routeCrm: 'Logged to CRM queue',
        breakdownTitle: 'Score breakdown',
        breakdownBase: 'Base',
        breakdownEmail: 'Valid email',
        breakdownBudget: 'Budget',
        breakdownUrgency: 'Urgency',
        breakdownCompany: 'Company',
        breakdownHint: 'Click for breakdown',
      },
    },
    showcases: {
      eyebrow: 'Real architecture',
      titleLead: 'Three deliverables you can inspect.',
      titleMuted: 'No fabricated clients or filler mockups.',
      subtitle:
        'Every panel mirrors real files from the LiebenJobs repository. Toggle states directly or load the service into your scope.',
      demoBadge: 'Technical showcase',
      items: [
        {
          id: 'n8n',
          serviceId: 'n8n',
          tag: 'n8n + AI',
          title: 'Lead Routing Engine',
          problem:
            'Warm prospects go cold when someone spends hours checking web forms and pasting fields into a sheet.',
          priceSummary: '$350 Standard · $750 Multi-channel',
          turnaround: '4 days',
          bullets: [
            'Importable 5-node JSON (Webhook, Code, IF, and 2 outputs)',
            'Explicit scoring rules: email, budget, urgency, and company',
            'Setup guide and sample payload verification',
          ],
          cta: 'Add n8n to scope',
          toggleA: 'Lead $800',
          toggleB: 'Lead $250',
        },
        {
          id: 'scraping',
          serviceId: 'scraping',
          tag: 'Python stdlib',
          title: 'B2B Data Hygiene Pipeline',
          problem:
            'Raw prospect lists mix duplicates, malformed domains, and bogus emails ending in .png or .svg.',
          priceSummary: '$120 (250 rows) · $280 (1,000 + script)',
          turnaround: '48h',
          bullets: [
            'Domain normalization via normalize_domain() with zero extra packages',
            'Automatic deduplication and image-extension email filtering',
            'UTF-8 CSV export ready for Sheets, Excel, or CRM import',
          ],
          cta: 'Add Scraping to scope',
          toggleA: 'Raw input',
          toggleB: 'Clean CSV',
        },
        {
          id: 'landing',
          serviceId: 'landing',
          tag: 'React + SEO',
          title: 'Editorial Web Conversion Build',
          problem:
            'A flat or sluggish template fails to explain what you sell in three seconds or guide visitors to act.',
          priceSummary: '$250 Starter · $450 Pro',
          turnaround: '72h',
          bullets: [
            'Responsive editorial hierarchy built for desktop (1440px) and mobile (390px)',
            'Meta tags, Open Graph, H1 to H3 semantics, and fast load times',
            '2 revision rounds included and clean code ready for Vercel or Netlify',
          ],
          cta: 'Add Landing to scope',
          toggleA: '1440px view',
          toggleB: '390px view',
        },
      ],
      n8nViz: {
        ifLabel: 'IF score >= 70',
        alertSub: '#alerts-sales-priority',
        crmSub: 'Leads_Standard_Queue',
        leadHigh: 'Norte Studio · $800 · urgent',
        leadStd: 'Pulse Agency · $250 · standard',
      },
      scrapingViz: {
        rawTitle: '6 raw rows',
        cleanTitle: '5 unique rows',
        removedLabel: 'duplicate removed',
        keptLabel: 'clean records',
        validLabel: 'valid_format',
        dupTag: 'DUPLICATE',
        upperTag: 'UPPER',
        dupShort: '1 dup',
      },
      landingViz: {
        day1: 'Day 1: Architecture & copy',
        day2: 'Day 2: UI & responsive',
        day3: 'Day 3: Tech SEO & deploy',
        checks: ['H1 to H3', 'Open Graph', 'Touch 44px'],
        desktopLabel: '1440px',
        mobileLabel: '390px',
        day1Blocks: ['Bitone hero', 'Tech proof', 'Scope', 'Closing CTA'],
        day2Tokens: ['#070a0d', '#2dd4bf', 'Sora', 'DM Sans'],
        day3Checks: ['meta description', 'og:title / og:type', 'JSON-LD Service', 'sitemap / robots'],
      },
    },
    scope: {
      eyebrow: 'Scope builder',
      titleLead: 'Build a fixed-price scope.',
      titleMuted: 'Or book ongoing monthly capacity.',
      subtitle:
        'Combine deliverables, toggle tiers, and generate a clean plain-text brief instantly. No lead-capture traps.',
      modeProject: 'Custom project',
      modeMonthly: 'Monthly partner',
      perMonth: '/ month',
      includedLabel: 'Included',
      selectedLabel: 'In scope',
      summaryTitle: 'Live summary & brief',
      totalLabel: 'Estimated total',
      turnaroundLabel: 'Estimated turnaround',
      daysUnit: 'days',
      paymentRailLabel: 'Preferred payment rail',
      goalLabel: 'Short goal (optional)',
      goalPlaceholder: 'e.g. Route Tally form leads into Slack alerts this week',
      previewLabel: 'Brief preview',
      copyBtn: 'Copy brief',
      downloadBtn: 'Download .txt',
      emptyTitle: 'No deliverables selected',
      emptyHint: 'Toggle at least one service on the left to calculate pricing and generate your brief.',
      rails: {
        escrow: 'LaborX (USDC or USDT escrow)',
        request: 'Request Finance (USDC/USDT invoice)',
        bitwage: 'Bitwage (ACH/SEPA bank transfer)',
      },
      services: {
        landing: {
          title: '72h Landing Page',
          tagline: 'Conversion-focused page with clean code and technical SEO basics.',
          turnaround: '3 days',
          baseLabel: 'Starter (1 pg)',
          proLabel: 'Pro (Multi)',
          baseDesc: 'Complete responsive single page with contact flow and deploy setup.',
          proDesc: 'Multi-section layout, crisp motion, and connected analytics.',
          deliverables: [
            'Responsive design tuned for desktop and mobile',
            'Conversion-first copy hierarchy and clear CTA flow',
            'Meta tags, Open Graph, and clean semantic HTML',
            '2 revision rounds included',
          ],
        },
        n8n: {
          title: 'n8n + AI Automation',
          tagline: 'Lead intake, validation, scoring, and routing without manual copy-paste.',
          turnaround: '4 days',
          baseLabel: 'Standard',
          proLabel: 'Multi-channel',
          baseDesc: 'One complete workflow with AI scoring, Sheets log, and alert.',
          proDesc: 'CRM integrations, multi-channel alerts, and error handling.',
          deliverables: [
            'Importable, documented n8n workflow JSON',
            'Normalization, email check, and deterministic scoring',
            'Outputs to Sheets/Notion/CRM plus Slack or Telegram',
            'Setup guide and verified end-to-end test run',
          ],
        },
        scraping: {
          title: 'B2B Scraping & Leads',
          tagline: 'Structured list of public prospects, deduplicated and CRM-ready.',
          turnaround: '48h',
          baseLabel: '250 rows',
          proLabel: '1,000 + Script',
          baseDesc: 'Up to 250 clean rows delivered in CSV and Google Sheets.',
          proDesc: 'Up to 1,000 rows plus the reusable Python script.',
          deliverables: [
            'Domain normalization and automatic deduplication',
            'Email format filtering (blocks .png/.svg false positives)',
            'UTF-8 CSV export with data coverage summary',
            'Public business records matched to your niche and city',
          ],
        },
        seo: {
          title: 'Technical SEO Audit',
          tagline: 'Prioritized review of indexing, speed, and page structure.',
          turnaround: '3 days',
          baseLabel: 'Report',
          proLabel: 'Report + Fixes',
          baseDesc: 'Full technical audit with prioritized PDF/Markdown checklist.',
          proDesc: 'Audit report plus direct implementation of quick-win fixes.',
          deliverables: [
            'Titles, meta descriptions, H1 to H3, sitemap, and robots.txt',
            'Speed, mobile usability, and broken link diagnostics',
            'Quick benchmark against 2 direct competitors',
            'Action plan sorted by impact (High, Medium, Low)',
          ],
        },
        bot: {
          title: '24/7 Telegram Bot + Mini App',
          tagline: 'Catalog, interactive quote builder, and lead alerts hosted free on Vercel.',
          turnaround: '3 days',
          baseLabel: '24/7 Bot',
          proLabel: 'Bot + Mini App',
          baseDesc: 'Webhook bot with commands, secret validation, and instant lead alerts.',
          proDesc: 'Includes custom Mini App plus n8n, Sheets, or CRM handoff.',
          deliverables: [
            '24/7 serverless webhook on Vercel (no server or PC required)',
            'Commands menu, brief intake, and instant owner alerts',
            'Branded Mini App with native sendData brief submission',
            'Encrypted environment secrets and handoff README',
          ],
        },
      },
      monthlyPlans: {
        maintenance: {
          title: 'n8n & Data Maintenance',
          subtitle: 'Keep active workflows healthy and B2B lists refreshed every month.',
          badge: 'No lock-in',
          bullets: [
            'Up to 3 monitored n8n workflows maintained across API updates',
            'Monthly refresh of up to 500 clean B2B leads',
            'Direct async support in a shared channel',
            'Pause or cancel at the end of any billing cycle',
          ],
        },
        execution: {
          title: 'Execution Club',
          subtitle: 'Ongoing capacity across landing pages, n8n, scraping, and SEO.',
          badge: 'Priority queue',
          bullets: [
            '1 active request at a time on a shared board',
            'Partial or full deliverables shipped every 48 to 72 hours',
            'Covers n8n flows, web updates, CSV pipelines, and audits',
            'Pay in USDC/USDT or bank invoice via Bitwage',
          ],
        },
      },
      noLockIn: 'No long-term contracts or retainers.',
      activeToggleAdd: 'Add',
      activeToggleRemove: 'Remove',
    },
    console: {
      eyebrow: 'Deliverable inspection',
      titleLead: 'Inspect the real files.',
      titleMuted: 'Filter, sort, and download with no signup.',
      subtitle:
        'Browse the sample CSV export, the importable 5-node n8n JSON workflow, and the Python stdlib cleaning logic.',
      tabCsv: 'sample_leads_output.csv',
      tabJson: 'lead-qualification-workflow.json',
      tabPython: 'lead_scraper.py',
      searchPlaceholder: 'Search company, city, or email...',
      filterAll: 'All',
      filterValid: 'Valid',
      filterMissing: 'No email',
      downloadCsv: 'Download .csv',
      copyJson: 'Copy JSON',
      downloadJson: 'Download .json',
      copyPython: 'Copy Python',
      formatJsCode: 'Format jsCode',
      rawJsCode: 'Raw JSON',
      resetFilters: 'Reset filters',
      emptySearch: 'No records match your current filter.',
      rowsShown: 'Showing',
      duplicatesRemoved: '2 duplicates removed during cleanup',
      jsonBadge: '5 nodes · importable in n8n v1',
      pythonBadge: 'Python stdlib · zero external packages',
      honestNote:
        'Interactive demo · Sample (.example) data and real files from the LiebenJobs repository.',
      columns: {
        company: 'Company',
        category: 'Category',
        city: 'City',
        email: 'Email',
        status: 'Status',
        notes: 'Notes',
      },
      statusValid: 'VALID',
      statusMissing: 'MISSING',
    },
    process: {
      eyebrow: 'How it works',
      titleLead: 'Four async steps.',
      titleMuted: 'No endless calls or surprise invoices.',
      steps: [
        {
          num: '01',
          title: 'Lock scope',
          timing: 'Day 0',
          desc: 'Share the brief generated here. We confirm deliverables, exact price, and delivery date in writing.',
        },
        {
          num: '02',
          title: 'Escrow or invoice',
          timing: 'Kickoff',
          desc: 'Fund the milestone via LaborX (USDC/USDT), Request Finance, or ACH/SEPA via Bitwage.',
        },
        {
          num: '03',
          title: 'Visible progress',
          timing: '24 to 48h',
          desc: 'We share a staging link, partial CSV, or live run capture before final handoff.',
        },
        {
          num: '04',
          title: 'Handoff + 2 rounds',
          timing: '48 to 96h',
          desc: 'You receive clean code, JSON, or CSV files with concise docs and 2 revision rounds included.',
        },
      ],
    },
    payments: {
      eyebrow: 'Payment rails',
      titleLead: 'Pay without friction.',
      titleMuted: 'Stablecoin escrow or traditional bank invoice.',
      subtitle:
        'Two clean, verifiable rails built for global teams, Spain, and Latin America.',
      stablecoins: {
        title: 'Stablecoins (USDC / USDT)',
        badge: 'Optional escrow',
        desc: 'Built for remote teams and international projects that prefer fast settlement without steep wire fees.',
        rows: [
          { label: 'Networks', value: 'Solana, Polygon, Arbitrum, Base' },
          { label: 'Escrow', value: 'LaborX, Direct Wallet' },
          { label: 'Crypto invoice', value: 'Request Finance' },
          { label: 'Settlement', value: 'Immediate upon release' },
        ],
      },
      bank: {
        title: 'Bank transfer (USD / EUR)',
        badge: 'Commercial invoice',
        desc: 'Designed for companies paying from a corporate bank account that need a formal PDF invoice.',
        rows: [
          { label: 'Rails', value: 'ACH (USD) and SEPA (EUR)' },
          { label: 'Processor', value: 'Bitwage' },
          { label: 'Document', value: 'Commercial PDF invoice' },
          { label: 'Currency', value: 'USD or EUR' },
        ],
      },
    },
    faq: {
      eyebrow: 'FAQ',
      titleLead: 'Straight answers.',
      titleMuted: 'Before you commit a dollar.',
      subtitle:
        'Everything worth knowing about turnaround, code ownership, sample data, and revisions.',
      items: [
        {
          q: 'Are the CSV table and simulator rows real clients?',
          a: 'No. They are fictional .example records built to demonstrate real lead_scraper.py cleaning and the exact 5-node n8n JSON scoring logic. We never publish private data or fabricated clients.',
        },
        {
          q: 'Do I own the source code and importable workflow files?',
          a: 'Yes. You get the deploy-ready web project, the n8n JSON file for your own instance, or the UTF-8 CSV alongside the reusable Python script on the Pro tier.',
        },
        {
          q: 'How does escrow payment work?',
          a: 'With LaborX, USDC/USDT funds stay protected in smart-contract escrow until you inspect the deliverable and approve the milestone. Direct wallet invoicing is also available via Request Finance or Bitwage (ACH/SEPA).',
        },
        {
          q: 'What do the 2 revision rounds cover?',
          a: 'Copy edits, section ordering, field mapping, and minor fixes inside the agreed scope. Any net-new feature is quoted separately before work starts.',
        },
        {
          q: 'Which languages and workflow style do you support?',
          a: 'We work asynchronously in English and Spanish using concise written updates, short Loom clips, or shared docs so timezone gaps do not slow shipping.',
        },
      ],
    },
    closing: {
      eyebrow: 'Next step',
      titleLead: 'Clear scope in one minute.',
      titleMuted: 'Production files in days, not months.',
      scopePrefix: 'Your current scope:',
      emptyScope: 'No deliverables selected in the builder yet.',
      copyBtn: 'Copy brief',
      downloadBtn: 'Download .txt',
      adjustBtn: 'Adjust scope',
      footerNote:
        'The simulator, brief builder, and file exports run 100% locally in your browser with zero third-party tracking.',
      columns: {
        services: 'Services',
        demos: 'Demo files',
        rails: 'Payments',
        info: 'Sections',
      },
      serviceLinks: {
        landing: '72h Landing Page',
        n8n: 'n8n + AI Automation',
        scraping: 'B2B Scraping',
        seo: 'Technical SEO Audit',
        bot: 'Telegram Bot + Mini App',
      },
      workflowFilename: 'lead-qualification-workflow.json',
      copyright: '© 2026 LiebenJobs.',
    },
    toasts: {
      flowExecuted: (score, priority, dest) =>
        `Workflow executed: ${score}/100 (${priority}) routed to ${dest}`,
      serviceAdded: (name) => `${name} added to your scope`,
      briefCopied: 'Brief copied to clipboard',
      briefCopyFail: 'Could not copy automatically. Download the .txt file.',
      briefDownloaded: 'Brief downloaded (.txt)',
      csvDownloaded: (count) => `CSV downloaded (${count} UTF-8 rows)`,
      jsonCopied: '5-node JSON copied',
      jsonDownloaded: 'n8n workflow downloaded (.json)',
      pythonCopied: 'lead_scraper.py snippet copied',
    },
  },
};
