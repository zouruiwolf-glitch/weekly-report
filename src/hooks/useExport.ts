import { useCallback } from 'react';
import { ReportData, ColorScheme } from '@/lib/report-types';

// 动态导入大体积库
const loadHtml2canvas = () => import('html2canvas');
const loadJsPDF = () => import('jspdf');

interface ExportOptions {
  reportData: ReportData;
  scheme: ColorScheme;
  bannerImage: string | null;
}

function applyCloneLayoutFixes(doc: Document) {
  const clonedElement = doc.querySelector('.phone-preview-inner') as HTMLElement;
  if (clonedElement) {
    clonedElement.style.width = '375px';
    clonedElement.style.maxWidth = '375px';
    clonedElement.style.overflow = 'visible';
    clonedElement.style.transform = 'none';
    clonedElement.style.zoom = '1';
  }

  const bannerContainer = doc.querySelector('.phone-preview-inner > div:first-child');
  if (bannerContainer) {
    (bannerContainer as HTMLElement).style.textAlign = 'center';
  }

  const sectionHeadingMains = doc.querySelectorAll('.preview-section-heading-main');
  sectionHeadingMains.forEach((el) => {
    const htmlEl = el as HTMLElement;
    htmlEl.style.display = 'flex';
    htmlEl.style.alignItems = 'center';
    htmlEl.style.minWidth = '0';
    htmlEl.style.flex = '1 1 auto';
  });

  const sectionHeadingBars = doc.querySelectorAll('.preview-section-heading-bar');
  sectionHeadingBars.forEach((el) => {
    const htmlEl = el as HTMLElement;
    htmlEl.style.width = '4px';
    htmlEl.style.minWidth = '4px';
    htmlEl.style.height = '18px';
    htmlEl.style.marginRight = '8px';
    htmlEl.style.borderRadius = '2px';
    htmlEl.style.flexShrink = '0';
    htmlEl.style.display = 'block';
  });

  const sectionHeadingTexts = doc.querySelectorAll('.preview-section-heading-text');
  sectionHeadingTexts.forEach((el) => {
    const htmlEl = el as HTMLElement;
    htmlEl.style.margin = '0';
    htmlEl.style.lineHeight = '18px';
    htmlEl.style.paddingTop = '1px';
    htmlEl.style.display = 'block';
    htmlEl.style.flex = '1 1 auto';
  });

  // 修复 html2canvas 对 gap 的兼容性，避免导出时局部错位
  const flexElements = doc.querySelectorAll('[class*="flex"]');
  flexElements.forEach((el) => {
    const htmlEl = el as HTMLElement;
    const computedStyle = window.getComputedStyle(htmlEl);
    const gapValue = computedStyle.gap;
    if (gapValue && gapValue !== '0px' && gapValue !== 'normal') {
      htmlEl.style.gap = '0';
      const children = htmlEl.children;
      for (let i = 0; i < children.length; i++) {
        const child = children[i] as HTMLElement;
        child.style.marginRight = gapValue;
      }
      if (children.length > 0) {
        const lastChild = children[children.length - 1] as HTMLElement;
        lastChild.style.marginRight = '0';
      }
    }
  });
}

export function useExport() {
  const exportPNG = useCallback(async (
    element: HTMLElement,
    options: ExportOptions
  ): Promise<boolean> => {
    const { reportData } = options;

    try {
      const { default: html2canvas } = await loadHtml2canvas();
      const canvas = await html2canvas(element, {
        scale: 2.5,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: 375,
        height: element.scrollHeight,
        windowWidth: 375,
        windowHeight: element.scrollHeight,
        logging: false,
        imageTimeout: 0,
        onclone: (doc) => {
          applyCloneLayoutFixes(doc);
        }
      });

      const link = document.createElement('a');
      link.download = `${reportData.title || '周报'}_${new Date().toISOString().slice(0, 10)}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      return true;
    } catch (error) {
      console.error('PNG导出错误:', error);
      return false;
    }
  }, []);

  const exportPDF = useCallback(async (
    element: HTMLElement,
    options: ExportOptions
  ): Promise<boolean> => {
    const { reportData } = options;

    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        loadHtml2canvas(),
        loadJsPDF()
      ]);

      const contentHeight = element.scrollHeight;
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: 375,
        height: contentHeight,
        windowWidth: 375,
        windowHeight: contentHeight,
        logging: false,
        imageTimeout: 0,
        onclone: (doc) => {
          applyCloneLayoutFixes(doc);
        }
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.85);
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const pdfWidth = 210;
      const ratio = pdfWidth / imgWidth;
      const pdfHeight = imgHeight * ratio;

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [pdfWidth, pdfHeight]
      });

      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      pdf.save(`${reportData.title || '周报'}_${new Date().toISOString().slice(0, 10)}.pdf`);

      return true;
    } catch (error) {
      console.error('PDF导出错误:', error);
      return false;
    }
  }, []);

  return { exportPNG, exportPDF };
}
