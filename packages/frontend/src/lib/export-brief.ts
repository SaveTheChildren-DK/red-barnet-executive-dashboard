import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

import { brandLogos } from '@/brand/tokens';

const PAGE_WIDTH_MM = 210;
const MARGIN_MM = 12;
const HEADER_MM = 24;
const FOOTER_MM = 12;

interface BriefOptions {
  /** The page content to capture. */
  element: HTMLElement;
  /** Section and page name, shown in the header. */
  title: string;
  appName: string;
  sourceName: string;
  isDark: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load an image for the brief.'));
    img.src = src;
  });
}

function cssColor(name: string, fallback: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.replace(/./g, '$&$&') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

function fileName(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `red-barnet-${slug || 'brief'}-${new Date().toISOString().slice(0, 10)}.pdf`;
}

/**
 * Downloads a one-page PDF brief of the page as the user sees it: logo header, the page's
 * KPIs and charts with the current filters, and a footer with the date and data source.
 */
export async function downloadBrief({ element, title, appName, sourceName, isDark }: BriefOptions) {
  const background = cssColor('--color-background', isDark ? '#222222' : '#f7f6f3');
  const foreground = cssColor('--color-foreground', isDark ? '#f2f2f2' : '#222221');
  const muted = cssColor('--color-muted-foreground', '#4a4f53');

  const [capture, logo] = await Promise.all([
    toPng(element, {
      pixelRatio: 2,
      backgroundColor: background,
      filter: (node) => !(node instanceof HTMLElement && node.dataset.exportIgnore !== undefined),
    }),
    loadImage(isDark ? brandLogos.colorNegative : brandLogos.colorPositive),
  ]);
  const shot = await loadImage(capture);

  const contentWidth = PAGE_WIDTH_MM - MARGIN_MM * 2;
  const contentHeight = (shot.naturalHeight / shot.naturalWidth) * contentWidth;
  const pageHeight = HEADER_MM + contentHeight + FOOTER_MM + MARGIN_MM;

  const pdf = new jsPDF({ unit: 'mm', format: [PAGE_WIDTH_MM, pageHeight], compress: true });
  pdf.setProperties({ title: `${appName}: ${title}`, subject: 'Executive brief' });

  pdf.setFillColor(...hexToRgb(background));
  pdf.rect(0, 0, PAGE_WIDTH_MM, pageHeight, 'F');

  const logoHeight = 9;
  const logoWidth = (logo.naturalWidth / logo.naturalHeight) * logoHeight;
  pdf.addImage(logo, 'PNG', MARGIN_MM, MARGIN_MM - 2, logoWidth, logoHeight);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(...hexToRgb(foreground));
  pdf.text(appName.toUpperCase(), PAGE_WIDTH_MM - MARGIN_MM, MARGIN_MM + 1.5, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(...hexToRgb(muted));
  pdf.text(title, PAGE_WIDTH_MM - MARGIN_MM, MARGIN_MM + 6, { align: 'right' });

  pdf.addImage(shot, 'PNG', MARGIN_MM, HEADER_MM, contentWidth, contentHeight);

  const generated = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeStyle: 'short' }).format(new Date());
  pdf.setFontSize(8);
  pdf.text(`Generated ${generated}  ·  Source: ${sourceName}`, MARGIN_MM, pageHeight - MARGIN_MM + 2);

  pdf.save(fileName(title));
}
