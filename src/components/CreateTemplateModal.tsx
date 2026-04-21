import { useState } from 'react';
import { COLOR_SCHEMES } from '@/lib/report-types';
import { X } from 'lucide-react';

interface CreateTemplateModalProps {
  onClose: () => void;
  onCreate: (name: string, schemeId: string, bannerImage: string | null) => void;
}

const CreateTemplateModal = ({ onClose, onCreate }: CreateTemplateModalProps) => {
  const [name, setName] = useState('');
  const [selectedSchemeId, setSelectedSchemeId] = useState('blue');
  const [bannerImage, setBannerImage] = useState<string | null>(null);

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setBannerImage(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate(name.trim(), selectedSchemeId, bannerImage);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-card rounded-2xl shadow-elevated w-[720px] max-h-[85vh] overflow-hidden animate-fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="bg-muted px-6 py-4 border-b border-border flex items-center justify-between">
          <h3 className="text-lg font-bold text-foreground">创建自定义模板</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto max-h-[calc(85vh-130px)] space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">模板名称</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="请输入模板名称"
              className="w-full px-3 py-2.5 border border-input rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary bg-card text-foreground transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Banner 背景</label>
            <div
              className="w-full h-28 rounded-xl flex items-center justify-center cursor-pointer overflow-hidden border border-border transition hover:border-primary"
              style={{
                background: bannerImage
                  ? `url(${bannerImage}) center/cover`
                  : COLOR_SCHEMES.find((s) => s.id === selectedSchemeId)?.bannerGradient,
              }}
              onClick={() => document.getElementById('banner-upload')?.click()}
            >
              <input type="file" id="banner-upload" className="hidden" accept="image/*" onChange={handleBannerUpload} />
              <div className="text-white/90 text-center">
                {bannerImage ? (
                  <button
                    onClick={(e) => { e.stopPropagation(); setBannerImage(null); }}
                    className="bg-destructive/80 text-white px-3 py-1 rounded-lg text-sm hover:bg-destructive transition"
                  >
                    清除图片
                  </button>
                ) : (
                  <p className="text-sm font-medium drop-shadow">点击上传 Banner 图片</p>
                )}
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">四级板块配色方案</label>
            <div className="grid grid-cols-5 gap-3">
              {COLOR_SCHEMES.map((scheme) => (
                <div
                  key={scheme.id}
                  onClick={() => setSelectedSchemeId(scheme.id)}
                  className={`rounded-xl p-3 cursor-pointer transition-all border-2 ${
                    selectedSchemeId === scheme.id ? 'border-primary shadow-card' : 'border-border hover:border-primary/30'
                  }`}
                >
                  <div className="h-12 rounded-lg mb-2" style={{ background: scheme.bannerGradient }} />
                  <p className="text-xs font-medium text-center text-foreground">{scheme.name}</p>
                  <div className="flex justify-center gap-1 mt-2">
                    {scheme.colors.map((c, i) => (
                      <div key={i} className="w-3 h-3 rounded-full" style={{ background: c }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-muted px-6 py-4 border-t border-border flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 border border-border rounded-lg hover:bg-card text-foreground transition text-sm">
            取消
          </button>
          <button onClick={handleCreate} className="px-5 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition text-sm font-medium">
            创建模板
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateTemplateModal;
