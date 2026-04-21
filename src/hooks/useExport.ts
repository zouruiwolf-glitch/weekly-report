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
          const clonedElement = doc.querySelector('.phone-preview-inner') as HTMLElement;
          if (clonedElement) {
            clonedElement.style.width = '375px';
            clonedElement.style.maxWidth = '375px';
            clonedElement.style.overflow = 'visible';
            clonedElement.style.transform = 'none';
            clonedElement.style.zoom = '1';
          }
          // 修复 html2canvas 字体显示问题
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
          // 修复 inline-block 元素的 vertical-align
          const inlineBlockElements = doc.querySelectorAll('[style*="inline-block"]');
          inlineBlockElements.forEach((el) => {
            const htmlEl = el as HTMLElement;
            htmlEl.style.verticalAlign = 'middle';
          });
          // 修复 Banner 区域文字居中
          const bannerContainer = doc.querySelector('.phone-preview-inner > div:first-child');
          if (bannerContainer) {
            (bannerContainer as HTMLElement).style.textAlign = 'center';
          }
          // 修复 flex 布局中的文字垂直居中
          const allFlexContainers = doc.querySelectorAll('[style*="display: flex"]');
          allFlexContainers.forEach((el) => {
            const htmlEl = el as HTMLElement;
            const computedStyle = window.getComputedStyle(htmlEl);
            const alignItems = computedStyle.alignItems;
            if (alignItems === 'center' || htmlEl.style.alignItems === 'center') {
              const children = htmlEl.children;
              for (let i = 0; i < children.length; i++) {
                const child = children[i] as HTMLElement;
                const childComputedStyle = window.getComputedStyle(child);
                if (childComputedStyle.display === 'inline-block' || child.style.display === 'inline-block') {
                  child.style.verticalAlign = 'middle';
                }
              }
            }
          });
          // 修复进度标签的垂直对齐
          const progressLabels = doc.querySelectorAll('[style*="整体进度"]');
          progressLabels.forEach((el) => {
            const htmlEl = el as HTMLElement;
            htmlEl.style.verticalAlign = 'middle';
            if (htmlEl.style.height && htmlEl.style.lineHeight) {
              const height = parseInt(htmlEl.style.height);
              const lineHeight = parseInt(htmlEl.style.lineHeight);
              if (lineHeight < height) {
                const paddingTop = (height - lineHeight) / 2;
                htmlEl.style.paddingTop = `${paddingTop}px`;
                htmlEl.style.paddingBottom = `${paddingTop}px`;
              }
            }
          });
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
          const clonedElement = doc.querySelector('.phone-preview-inner') as HTMLElement;
          if (clonedElement) {
            clonedElement.style.width = '375px';
            clonedElement.style.maxWidth = '375px';
            clonedElement.style.overflow = 'visible';
          }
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
