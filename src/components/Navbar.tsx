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

const Navbar = ({ activeTab, onTabChange, wordCount = 0, sectionCount = 0 }: NavbarProps) => {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50 shadow-soft">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center flex-shrink-0">
            <div className="flex-shrink-0 flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-soft">
                <FileText className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold text-foreground tracking-tight">AI 政务周报系统</h1>
                  <span className="text-[10px] px-1.5 py-0.5 bg-primary/10 text-primary rounded font-medium">v1.0</span>
                </div>
                <p className="text-[11px] text-muted-foreground">龙岗区政务周报智能生成与管理平台</p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center flex-1">
            <div className="flex space-x-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                    activeTab === tab.id
                      ? 'bg-primary text-primary-foreground shadow-soft'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <tab.Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            {activeTab === 'editor' && (
              <div className="flex items-center gap-3 text-xs text-muted-foreground border-r border-border pr-4">
                <span>{sectionCount} 个板块</span>
                <span>·</span>
                <span>{wordCount} 字</span>
              </div>
            )}
            <button
              onClick={() => setDark(!dark)}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition"
              title={dark ? '切换亮色模式' : '切换暗色模式'}
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Dialog open={aboutOpen} onOpenChange={setAboutOpen}>
              <DialogTrigger asChild>
                <button
                  className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition flex items-center gap-1 text-sm"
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
