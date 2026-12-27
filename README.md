# LiebenJobs

Sitio web bilingüe (**ES / EN**) de **LiebenJobs** — landing pages, automatizaciones **n8n + IA**, scraping/limpieza B2B y auditorías SEO técnicas a precio fijo.

## Stack
- **React 19 + Vite + TypeScript**
- **Tailwind CSS v4**
- **Framer Motion** (`motion`, paralaje suave, `layoutId`, `prefers-reduced-motion`)
- **Lucide React** & **Sonner**

## Características
- **Tablero 3D interactivo de n8n** (`lead-qualification-workflow.json` real de 5 nodos) con paralaje, desglose matemático clicable del score y traza de ejecución.
- **3 Showcases técnicas** con mini-pipelines escalonados y `D1 / D2 / D3` interactivos.
- **Constructor de alcance y brief** con persistencia en URL (`?m=...&s=...&r=...`), radio buttons de riel de pago (`Escrow`, `Request Finance`, `Bitwage`), **Enviar correo** (`mailto:liebenchamusca200@gmail.com`), **Telegram** (`@Amygdalae`), **Copiar brief** y **Descargar `.txt`**.
- **Consola de archivos reales:** `sample_leads_output.csv` (búsqueda, filtros, ordenamiento, exportación UTF-8 protegida contra CWE-1236) + JSON completo de 5 nodos con **`Formatear jsCode`** + `lead_scraper.py` con resaltado sintáctico.
- **Seguridad:** cabeceras CSP/HSTS/XFO listas en `vercel.json` y `public/_headers`, y workflow CI en `.github/workflows/security.yml` (**Gitleaks + OSV-Scanner + Semgrep**).

## Desarrollo local
```bash
npm install
npm run dev
```

## Build de producción
```bash
npx tsc --noEmit && npm run build
```

## Contacto
- **Email:** `liebenchamusca200@gmail.com`
- **Telegram:** [`@Amygdalae`](https://t.me/Amygdalae)
