import { useCallback } from 'react';
import { ReportData, ColorScheme } from '@/lib/report-types';

const EXPORT_WIDTH = 375;
const MAX_WECHAT_PIXEL_RATIO = 2.5;
const MIN_WECHAT_PIXEL_RATIO = 2;
const TARGET_WECHAT_IMAGE_PIXELS = 8_000_000;
const PX_TO_MM = 25.4 / 96;

const loadHtmlToImage = () => import('html-to-image');
const loadJsPdf = () => import('jspdf');

interface ExportOptions {
  reportData: ReportData;
  scheme: ColorScheme;
  bannerImage: string | null;
}

interface ExportResult {
  success: boolean;
  fileName?: string;
  filePath?: string;
  method?: 'desktop' | 'browser' | 'print';
}

declare global {
  interface Window {
    __TAURI_INTERNALS__?: unknown;
  }
}

function getSafeFileName(name: string) {
  return name.replace(/[\\/:*?"<>|]/g, '_').trim() || '周报';
}

async function dataUrlToBlob(dataUrl: string) {
  const response = await fetch(dataUrl);
  return response.blob();
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();

  window.setTimeout(() => {
    link.remove();
    URL.revokeObjectURL(url);
  }, 1000);
}

async function saveDataUrl(dataUrl: string, fileName: string): Promise<ExportResult> {
  const tauriCore = await import('@tauri-apps/api/core');

  if (tauriCore.isTauri() || window.__TAURI_INTERNALS__) {
    const filePath = await tauriCore.invoke<string>('save_data_url_to_downloads', { fileName, dataUrl });
    return { success: true, fileName, filePath, method: 'desktop' };
  }

  const blob = await dataUrlToBlob(dataUrl);
  downloadBlob(blob, fileName);
  return { success: true, fileName, method: 'browser' };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function createPngDataUrl(element: HTMLElement) {
  const { clone, dispose } = createExportClone(element);

  try {
    const htmlToImage = await loadHtmlToImage();
    await waitForStableLayout(clone);

    const contentHeight = getElementHeight(clone);
    clone.style.height = `${contentHeight}px`;

    const dataUrl = await htmlToImage.toPng(clone, {
      cacheBust: true,
      backgroundColor: '#ffffff',
      pixelRatio: getWechatPixelRatio(contentHeight),
      width: EXPORT_WIDTH,
      height: contentHeight,
      style: {
        width: `${EXPORT_WIDTH}px`,
        height: `${contentHeight}px`,
        overflow: 'visible',
        transform: 'none',
      },
    });

    return { dataUrl, contentHeight };
  } finally {
    dispose();
  }
}

async function waitForStableLayout(root: HTMLElement, doc: Document = document) {
  if ('fonts' in doc) {
    await doc.fonts.ready.catch(() => undefined);
  }

  const images = Array.from(root.querySelectorAll('img'));
  await Promise.all(
    images.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
    })
  );

  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

function createExportClone(element: HTMLElement) {
  const stage = document.createElement('div');
  stage.setAttribute('aria-hidden', 'true');
  stage.className = 'export-capture-stage';
  Object.assign(stage.style, {
    position: 'fixed',
    left: '-10000px',
    top: '0',
    width: `${EXPORT_WIDTH}px`,
    overflow: 'visible',
    pointerEvents: 'none',
    background: '#ffffff',
    zIndex: '-1',
  });

  const clone = element.cloneNode(true) as HTMLElement;
  clone.classList.add('export-capture-node');
  Object.assign(clone.style, {
    width: `${EXPORT_WIDTH}px`,
    maxWidth: `${EXPORT_WIDTH}px`,
    height: 'auto',
    minHeight: '0',
    overflow: 'visible',
    transform: 'none',
    zoom: '1',
  });

  stage.appendChild(clone);
  document.body.appendChild(stage);

  return {
    clone,
    dispose: () => stage.remove(),
  };
}

function getElementHeight(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  return Math.ceil(Math.max(element.scrollHeight, element.offsetHeight, rect.height));
}

function getWechatPixelRatio(contentHeight: number) {
  const balancedRatio = Math.sqrt(TARGET_WECHAT_IMAGE_PIXELS / (EXPORT_WIDTH * contentHeight));
  return Math.min(MAX_WECHAT_PIXEL_RATIO, Math.max(MIN_WECHAT_PIXEL_RATIO, balancedRatio));
}

function collectPageStyles() {
  const styles = Array.from(document.querySelectorAll<HTMLStyleElement | HTMLLinkElement>('style, link[rel="stylesheet"]'));
  return styles
    .map((node) => {
      if (node.tagName.toLowerCase() === 'style') {
        return `<style>${(node as HTMLStyleElement).innerHTML}</style>`;
      }

      const link = node as HTMLLinkElement;
      return `<link rel="stylesheet" href="${link.href}">`;
    })
    .join('\n');
}

function buildPrintHtml(element: HTMLElement, reportTitle: string, contentHeight: number) {
  const widthMm = (EXPORT_WIDTH * PX_TO_MM).toFixed(2);
  const heightMm = (Math.max(contentHeight, 1) * PX_TO_MM + 2).toFixed(2);

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=${EXPORT_WIDTH}, initial-scale=1" />
    <title>${escapeHtml(reportTitle)}</title>
    ${collectPageStyles()}
    <style>
      @page {
        size: ${widthMm}mm ${heightMm}mm;
        margin: 0;
      }

      html,
      body {
        margin: 0;
        padding: 0;
        width: ${EXPORT_WIDTH}px;
        min-height: ${contentHeight}px;
        background: #ffffff;
        overflow: visible;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }

      .print-export-root {
        width: ${EXPORT_WIDTH}px;
        min-height: ${contentHeight}px;
        overflow: visible;
        background: #ffffff;
      }

      .phone-preview-inner {
        width: ${EXPORT_WIDTH}px !important;
        max-width: ${EXPORT_WIDTH}px !important;
        height: auto !important;
        overflow: visible !important;
        transform: none !important;
        box-shadow: none !important;
      }
    </style>
  </head>
  <body>
    <main class="print-export-root">${element.outerHTML}</main>
    <script>
      const waitForImages = () => Promise.all(
        Array.from(document.images).map((img) => img.complete ? Promise.resolve() : new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        }))
      );

      Promise.resolve(document.fonts ? document.fonts.ready : undefined)
        .then(waitForImages)
        .then(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
        .then(() => {
          window.focus();
          window.print();
        });
    </script>
  </body>
</html>`;
}

export function useExport() {
  const exportPNG = useCallback(async (
    element: HTMLElement,
    options: ExportOptions
  ): Promise<ExportResult> => {
    const { reportData } = options;

    try {
      const { dataUrl } = await createPngDataUrl(element);
      const fileName = `${getSafeFileName(reportData.title || '周报')}_${new Date().toISOString().slice(0, 10)}.png`;
      return await saveDataUrl(dataUrl, fileName);
    } catch (error) {
      console.error('PNG导出错误:', error);
      return { success: false };
    }
  }, []);

  const exportPDF = useCallback(async (
    element: HTMLElement,
    options: ExportOptions
  ): Promise<ExportResult> => {
    const { reportData } = options;

    try {
      const { dataUrl, contentHeight } = await createPngDataUrl(element);
      const { jsPDF } = await loadJsPdf();
      const widthMm = EXPORT_WIDTH * PX_TO_MM;
      const heightMm = Math.max(contentHeight, 1) * PX_TO_MM;
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [widthMm, heightMm],
        compress: true,
      });

      pdf.addImage(dataUrl, 'PNG', 0, 0, widthMm, heightMm, undefined, 'FAST');

      const fileName = `${getSafeFileName(reportData.title || '周报')}_${new Date().toISOString().slice(0, 10)}.pdf`;
      return await saveDataUrl(pdf.output('datauristring'), fileName);
    } catch (error) {
      console.error('PDF导出错误:', error);
      return { success: false };
    }
  }, []);

  return { exportPNG, exportPDF };
}
