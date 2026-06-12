import { useState, useEffect, useRef } from 'react';
import { ReportData, ColorScheme, COLOR_SCHEMES } from '@/lib/report-types';
import { Calendar, FileText, Trash2, Download, RotateCcw, Upload } from 'lucide-react';
import { toast } from 'sonner';

interface HistoryItem {
  id: string;
  title: string;
  department: string;
  period: string;
  createdAt: string;
  reportData: ReportData;
  schemeId: string;
  bannerImage: string | null;
}

interface HistoryArchiveProps {
  onLoadReport?: (reportData: ReportData, scheme: ColorScheme, bannerImage: string | null) => void;
}

const HISTORY_KEY = 'weeklyReportHistory';

const HistoryArchive = ({ onLoadReport }: HistoryArchiveProps) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 加载历史记录
  useEffect(() => {
    const saved = localStorage.getItem(HISTORY_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHistory(parsed);
      } catch (e) {
        console.error('Failed to parse history:', e);
      }
    }
  }, []);

  // 保存历史记录到 localStorage
  const saveHistory = (newHistory: HistoryItem[]) => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    setHistory(newHistory);
  };

  // 删除历史记录
  const handleDelete = (id: string) => {
    const newHistory = history.filter(item => item.id !== id);
    saveHistory(newHistory);
    toast.success('已删除历史记录');
    if (selectedItem?.id === id) {
      setSelectedItem(null);
    }
  };

  // 加载历史记录到编辑器
  const handleLoad = (item: HistoryItem) => {
    const scheme = COLOR_SCHEMES.find(s => s.id === item.schemeId) || COLOR_SCHEMES[0];
    onLoadReport?.(item.reportData, scheme, item.bannerImage);
    toast.success('已加载历史周报');
  };

  // 查看详情
  const handleView = (item: HistoryItem) => {
    setSelectedItem(item);
  };

  // 导出为 JSON
  const handleExport = (item: HistoryItem) => {
    const dataStr = JSON.stringify(item, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${item.title}_${item.createdAt.slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('已导出历史记录');
  };

  // 清空所有历史
  const handleClearAll = () => {
    if (confirm('确定要清空所有历史记录吗？此操作不可恢复。')) {
      localStorage.removeItem(HISTORY_KEY);
      setHistory([]);
      setSelectedItem(null);
      toast.success('已清空所有历史记录');
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // 导入 JSON
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const importedItem: HistoryItem = JSON.parse(content);

        // 验证数据格式
        if (!importedItem.reportData || !importedItem.title) {
          toast.error('无效的 JSON 文件格式');
          return;
        }

        // 生成新的 ID 和导入时间
        const newItem: HistoryItem = {
          ...importedItem,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        };

        // 添加到历史记录
        const newHistory = [newItem, ...history];
        saveHistory(newHistory);
        toast.success('导入成功');
      } catch (error) {
        console.error('导入失败:', error);
        toast.error('导入失败，请检查 JSON 文件格式');
      }
    };
    reader.readAsText(file);

    // 重置 input
    e.target.value = '';
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 animate-fade-in">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json"
        className="hidden"
      />
      <div className="tool-surface mb-6 flex items-center justify-between bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(247,250,252,0.98))] px-5 py-4 dark:bg-slate-900">
        <div>
          <div className="tool-section-title">历史任务库</div>
          <p className="mt-1 text-sm text-muted-foreground">查看、复用和导入历史周报记录。</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleImportClick}
            className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm text-white shadow-sm transition hover:opacity-90"
            style={{ background: 'var(--gradient-purple)' }}
          >
            <Upload className="w-4 h-4" />
            导入 JSON
          </button>
          {history.length > 0 && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-white px-4 py-2 text-sm text-destructive transition hover:bg-destructive/5 dark:bg-slate-950 dark:hover:bg-destructive/10"
            >
              <Trash2 className="w-4 h-4" />
              清空全部
            </button>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <div className="tool-surface overflow-hidden">
          <div className="px-8 py-16 text-center">
            <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📋</span>
            </div>
            <p className="text-muted-foreground font-medium">暂无历史记录</p>
            <p className="text-sm text-muted-foreground/70 mt-1">完成并导出周报后将自动归档</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item) => (
            <div
              key={item.id}
              className="tool-surface cursor-pointer p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg group"
              onClick={() => handleView(item)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-foreground text-lg truncate">{item.title}</h3>
                    <span className="text-xs px-2 py-0.5 bg-muted text-muted-foreground rounded-full">
                      {item.department}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {item.period}
                    </span>
                    <span className="flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" />
                      {item.reportData.sections.length} 个板块
                    </span>
                    <span>{formatDate(item.createdAt)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLoad(item);
                    }}
                    className="p-2 text-primary hover:bg-primary/10 rounded-lg transition"
                    title="加载到编辑器"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleExport(item);
                    }}
                    className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition"
                    title="导出 JSON"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item.id);
                    }}
                    className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition"
                    title="删除"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 详情弹窗 */}
      {selectedItem && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="max-h-[80vh] w-full max-w-2xl overflow-hidden rounded-[24px] border border-border bg-card shadow-[0_28px_70px_-24px_rgba(15,23,42,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-border bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(247,250,252,0.98))] p-6 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-foreground">{selectedItem.title}</h3>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              </div>
              <p className="text-muted-foreground mt-1">{selectedItem.department} · {selectedItem.period}</p>
            </div>
            <div className="p-6 overflow-y-auto max-h-[50vh]">
              <div className="space-y-3">
                {selectedItem.reportData.sections.map((section, idx) => (
                  <div key={section.id} className="border-l-2 border-primary/30 pl-3">
                    <h4 className="font-medium text-foreground">{idx + 1}. {section.title}</h4>
                    {section.content && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{section.content}</p>
                    )}
                    {section.children && section.children.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {section.children.map((child, childIdx) => (
                          <div key={child.id} className="text-sm text-muted-foreground pl-3">
                            {idx + 1}.{childIdx + 1} {child.title}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="p-6 border-t border-border flex justify-end gap-3">
              <button
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 text-muted-foreground hover:text-foreground transition"
              >
                关闭
              </button>
              <button
                onClick={() => {
                  handleLoad(selectedItem);
                  setSelectedItem(null);
                }}
                className="flex items-center gap-2 rounded-xl px-4 py-2 text-white transition hover:opacity-90"
                style={{ background: 'var(--gradient-green)' }}
              >
                <RotateCcw className="w-4 h-4" />
                加载到编辑器
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryArchive;
