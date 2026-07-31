import { FileText, LayoutGrid, Upload, Edit3, Archive, Moon, Sun, Info } from 'lucide-react';
import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { APP_VERSION } from '@/lib/app-meta';

interface NavbarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  wordCount?: number;
  sectionCount?: number;
}

const tabs = [
  { id: 'import', label: '文档导入', Icon: Upload },
  { id: 'editor', label: '正文编辑', Icon: Edit3 },
  { id: 'history', label: '历史任务库', Icon: Archive },
  { id: 'template', label: '模板中心', Icon: LayoutGrid },
];

const THEME_STORAGE_KEY = 'weekly-report-theme';

const Navbar = ({ activeTab, onTabChange, wordCount = 0, sectionCount = 0 }: NavbarProps) => {
  const [dark, setDark] = useState(() => {
    const root = document.documentElement;
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === 'dark') return true;
    if (savedTheme === 'light') return false;
    return root.classList.contains('dark');
  });
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    window.localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <nav
      className="sticky top-0 z-50 border-b border-black/10 text-white"
      style={{ background: 'var(--gradient-primary)', boxShadow: '0 12px 24px -18px rgba(15, 23, 42, 0.6)' }}
    >
      <div className="max-w-full mx-auto px-4 sm:px-5 lg:px-6">
        <div className="flex min-h-[58px] flex-wrap items-center gap-3 py-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/16 ring-1 ring-white/20 backdrop-blur">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-[17px] font-semibold tracking-[0.08em] text-white">AI 政务周报系统</h1>
                <span className="rounded-full bg-white/16 px-2 py-0.5 text-[10px] font-semibold text-white/92 ring-1 ring-white/20">
                  v{APP_VERSION}
                </span>
              </div>
              <p className="truncate text-[11px] text-white/78">左侧编辑填报，右侧实时预览与导出</p>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 items-center justify-center">
            <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-white/10 p-1 ring-1 ring-white/12 backdrop-blur-sm">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-white/78 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <tab.Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {activeTab === 'editor' && (
              <div className="hidden items-center gap-2 rounded-xl bg-white/10 px-3 py-1.5 text-xs text-white/85 ring-1 ring-white/12 md:flex">
                <span>{sectionCount} 个板块</span>
                <span className="text-white/45">|</span>
                <span>{wordCount} 字</span>
              </div>
            )}
            <button
              onClick={() => setDark(!dark)}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white/82 ring-1 ring-white/12 transition hover:bg-white/16 hover:text-white"
              title={dark ? '切换亮色模式' : '切换暗色模式'}
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Dialog open={aboutOpen} onOpenChange={setAboutOpen}>
              <DialogTrigger asChild>
                <button
                  className="flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-sm text-white/82 ring-1 ring-white/12 transition hover:bg-white/16 hover:text-white"
                  title="关于"
                >
                  <Info className="w-4 h-4" />
                  <span className="hidden sm:inline">关于</span>
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    关于政务周报智能系统
                  </DialogTitle>
                  <DialogDescription className="pt-4 space-y-3 text-left">
                    <p>
                      本项目由<span className="font-medium text-foreground">龙岗区政数局数据管理科</span>倾力打造，
                      致力于简化政务周报制作流程，让数据汇报更高效、更专业。
                    </p>
                    <p>
                      本项目是个人采用 AI 辅助编程技术（Vibe Coding）开发完成的产品，
                      欢迎使用并提出宝贵意见，期待与您交流探讨！
                    </p>
                    <div className="pt-2 text-xs text-muted-foreground border-t border-border mt-3">
                      © 2026 龙岗区政数服务和数据管理局 · 数据管理科
                    </div>
                  </DialogDescription>
                </DialogHeader>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
