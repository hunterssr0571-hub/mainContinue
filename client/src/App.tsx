import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Settings,
  Trash2,
  RefreshCw,
  Search,
  ExternalLink,
  Activity,
  ArrowRight,
  Server,
  Key,
  Eye,
  EyeOff,
  Box,
  X,
  ChevronDown,
  ChevronLeft
} from 'lucide-react';

interface Article {
  id: number;
  source: 'reddit' | 'twitter' | 'exa';
  externalId: string;
  title: string;
  content: string;
  url: string;
  publishedAt: string;
  author: string;
  aiScore: number;
  aiCategory: 'S' | 'A' | 'B' | 'C';
  aiSummary: string;
}

interface Settings {
  llm_provider: string;
  llm_api_key: string;
  llm_base_url: string;
  llm_model: string;
  exa_api_key: string;
}

const SetupGuideModal = ({ isOpen, onOpenSettings }: { isOpen: boolean; onOpenSettings: () => void }) => {
  if (!isOpen) return null;
  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-[20px] keep-px">
      <div className="bg-white rounded-[32px] w-full max-w-[340px] p-[24px] shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="w-[64px] h-[64px] bg-blue-50 rounded-[20px] flex items-center justify-center mb-[20px] mx-auto text-blue-600">
          <Activity className="w-[32px] h-[32px]" />
        </div>
        <h2 className="text-[24px] font-bold text-slate-900 text-center mb-[12px]">欢迎使用</h2>
        <p className="text-slate-500 text-center mb-[24px] text-[14px] leading-relaxed">
          开始探索之前，请先配置您的 API 密钥，以便获取最新的 AI 咨询。
        </p>
        <button
          onClick={onOpenSettings}
          className="w-full bg-[#3B82F6] text-white py-[16px] rounded-[16px] font-bold text-[16px] flex items-center justify-center gap-[8px] hover:bg-blue-600 transition-colors shadow-lg active:scale-95"
        >
          立即配置 <ArrowRight className="w-[20px] h-[20px]" />
        </button>
      </div>
    </div>
  );
};

const SettingsModal = ({ isOpen, onClose, onSaveSuccess }: { isOpen: boolean; onClose: () => void; onSaveSuccess: () => void }) => {
  const [settings, setSettings] = useState<Settings>({
    llm_provider: 'OpenAI',
    llm_api_key: '',
    llm_base_url: 'https://api.openai.com/v1',
    llm_model: 'gpt-3.5-turbo',
    exa_api_key: '',
  });
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success?: boolean, message?: string, error?: string } | null>(null);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isOpen) {
      axios.get('/api/settings').then(res => {
        setSettings(res.data);
        if (res.data.llm_model) {
          setAvailableModels([res.data.llm_model]);
        }
      });
    }
  }, [isOpen]);

  const handleSave = async () => {
    try {
      await axios.post('/api/settings', settings);
      onSaveSuccess();
      onClose();
    } catch (err) {
      alert('保存失败');
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await axios.post('/api/test-connection', {
        apiKey: settings.llm_api_key,
        baseUrl: settings.llm_base_url,
        model: settings.llm_model
      });
      if (res.data.success) {
        setTestResult({ success: true, message: res.data.message });
        if (res.data.models && res.data.models.length > 0) {
          setAvailableModels(res.data.models);
        }
      } else {
        setTestResult({ success: false, error: res.data.error || '连接失败' });
      }
    } catch (err: any) {
      setTestResult({ success: false, error: err.response?.data?.error || '请求失败' });
    } finally {
      setIsTesting(false);
    }
  };

  if (!isOpen) return null;

  const togglePassword = (field: string) => {
    setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const InputField = ({ label, field, icon: Icon, placeholder, type: customType }: { label: string, field: keyof Settings, icon: any, placeholder?: string, type?: string }) => (
    <div className="mb-[16px]">
      <label className="block text-[12px] font-bold text-slate-400 mb-[6px] ml-[4px] uppercase tracking-wider">{label}</label>
      <div className="relative group">
        <div className="absolute left-[14px] top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
          <Icon className="w-[18px] h-[18px]" />
        </div>
        <input
          type={customType || ((field.toLowerCase().includes('key') || field.toLowerCase().includes('secret') || field.toLowerCase().includes('token')) ? (showPassword[field] ? 'text' : 'password') : 'text')}
          value={settings[field]}
          onChange={e => setSettings({ ...settings, [field]: e.target.value })}
          placeholder={placeholder}
          className="w-full bg-slate-50 border-none rounded-[16px] pl-[44px] pr-[70px] py-[16px] text-[16px] focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
        />
        <div className="absolute right-[12px] top-1/2 -translate-y-1/2 flex items-center gap-[4px]">
          {settings[field] && (
            <button
              onClick={() => setSettings({ ...settings, [field]: '' })}
              className="p-[6px] text-slate-300 hover:text-slate-500 transition-colors"
            >
              <X className="w-[16px] h-[16px]" />
            </button>
          )}
          {(field.toLowerCase().includes('key') || field.toLowerCase().includes('secret') || field.toLowerCase().includes('token')) && (
            <button
              onClick={() => togglePassword(field)}
              className="p-[6px] text-slate-300 hover:text-slate-500 transition-colors"
            >
              {showPassword[field] ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-[20px] keep-px">
      <div className="bg-white rounded-[32px] w-full max-w-[360px] min-h-[500px] max-h-[85%] flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
        <div className="p-[16px] border-b border-slate-50 flex items-center justify-between flex-shrink-0">
          <h2 className="text-[20px] font-bold text-slate-900">参数配置</h2>
          <button onClick={onClose} className="p-[8px] hover:bg-slate-100 rounded-[12px] transition-colors">
            <Trash2 className="w-[20px] h-[20px] text-slate-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-[24px] custom-scrollbar">
          <div className="space-y-[24px]">
            <section>
              <h3 className="text-[12px] font-black text-blue-600 mb-[16px] flex items-center gap-[6px]">
                <Box className="w-[14px] h-[14px]" /> AI 模型配置
              </h3>

              <div className="mb-[16px]">
                <label className="block text-[12px] font-bold text-slate-400 mb-[6px] ml-[4px] uppercase tracking-wider">接口风格</label>
                <div className="flex gap-[8px]">
                  {['OpenAI', 'Anthropic', 'Gemini'].map(p => (
                    <button
                      key={p}
                      onClick={() => setSettings({ ...settings, llm_provider: p })}
                      className={`flex-1 py-[10px] rounded-[12px] text-[13px] font-bold transition-all ${settings.llm_provider === p
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                        }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <InputField label="API Base URL" field="llm_base_url" icon={Server} placeholder="https://api.openai.com/v1" />
              <InputField label="API Key" field="llm_api_key" icon={Key} placeholder="sk-..." />

              <div className="mb-[16px] relative">
                <label className="block text-[12px] font-bold text-slate-400 mb-[6px] ml-[4px] uppercase tracking-wider">模型名称</label>
                <div className="relative group">
                  <div className="absolute left-[14px] top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none z-10">
                    <Activity className="w-[18px] h-[18px]" />
                  </div>

                  <button
                    onClick={() => {
                      if (availableModels.length > 0) setShowModelPicker(true);
                    }}
                    disabled={availableModels.length === 0}
                    className={`w-full bg-slate-50 border-none rounded-[16px] pl-[44px] pr-[16px] py-[16px] text-[15px] font-medium transition-all outline-none text-left flex items-center ${availableModels.length > 0 ? 'text-slate-900 cursor-pointer hover:bg-slate-100' : 'text-slate-300 cursor-not-allowed'
                      }`}
                  >
                    <span className="truncate flex-1">{settings.llm_model || (isTesting ? '正在获取...' : '等待测试后获取')}</span>
                    {availableModels.length > 0 && (
                      <div className="ml-[8px] text-slate-400">
                        <ChevronDown className="w-[18px] h-[18px]" />
                      </div>
                    )}
                  </button>
                </div>
              </div>

              <button
                onClick={handleTestConnection}
                disabled={isTesting}
                className={`w-full py-[12px] rounded-[12px] text-[13px] font-bold border-2 border-dashed transition-all mb-[8px] ${isTesting ? 'opacity-50 cursor-wait' : 'border-blue-100 text-blue-600 hover:bg-blue-50'
                  }`}
              >
                {isTesting ? '正在测试连接...' : '测试连通性'}
              </button>

              {testResult && (
                <div className={`p-[12px] rounded-[12px] text-[12px] font-medium animate-in fade-in slide-in-from-top-2 ${testResult.success ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                  }`}>
                  {testResult.success ? testResult.message : testResult.error}
                </div>
              )}
            </section>

            <section>
              <h3 className="text-[12px] font-black text-blue-600 mb-[16px] flex items-center gap-[6px]">
                <Search className="w-[14px] h-[14px]" /> Exa.ai 搜索配置
              </h3>
              <InputField label="Exa API Key" field="exa_api_key" icon={Key} />
            </section>
          </div>
        </div>

        <div className="p-[24px] border-t border-slate-50 flex gap-[12px] flex-shrink-0">
          <button onClick={onClose} className="flex-1 py-[16px] rounded-[16px] text-slate-500 font-bold text-[16px] hover:bg-slate-50 transition-colors">取消</button>
          <button onClick={handleSave} className="flex-1 py-[16px] rounded-[16px] bg-[#3B82F6] text-white font-bold text-[16px] hover:bg-blue-600 transition-colors shadow-lg active:scale-95">保存配置</button>
        </div>

        {/* Full-Screen Model Picker Overlay */}
        {showModelPicker && (
          <div className="absolute inset-0 bg-white z-[200] flex flex-col animate-in slide-in-from-bottom duration-300">
            <div className="p-[16px] border-b border-slate-50 flex items-center justify-between">
              <button
                onClick={() => setShowModelPicker(false)}
                className="p-[8px] hover:bg-slate-50 rounded-[12px] transition-colors flex items-center gap-[4px] text-blue-600"
              >
                <ChevronLeft className="w-[20px] h-[20px]" />
                <span className="text-[14px] font-bold">返回</span>
              </button>
              <h2 className="text-[16px] font-black text-slate-900 pr-[40px]">选择模型</h2>
              <div></div>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {availableModels.map(m => (
                <button
                  key={m}
                  onClick={() => {
                    setSettings({ ...settings, llm_model: m });
                    setShowModelPicker(false);
                  }}
                  className={`w-full text-left px-[24px] py-[20px] text-[15px] font-medium transition-colors border-b border-slate-50 ${settings.llm_model === m ? 'text-blue-600 bg-blue-50/50' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                >
                  <div className="break-all">{m}</div>
                </button>
              ))}
            </div>
            <div className="p-[20px] bg-slate-50/50 text-center">
              <p className="text-[12px] text-slate-400 font-medium">共发现 {availableModels.length} 个可用模型</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [pcScale, setPcScale] = useState(1);
  const [isFetching, setIsFetching] = useState(false);
  const [toast, setToast] = useState<{ message: string, id: number } | null>(null);

  const showToast = (message: string) => {
    const id = Date.now();
    setToast({ message, id });
    setTimeout(() => {
      setToast(prev => prev?.id === id ? null : prev);
    }, 3000);
  };

  useEffect(() => {
    const updateScale = () => {
      // Mockup mode threshold lowered to 360 to support DevTools simulation
      if (window.innerWidth >= 360) {
        // We want the internal content (100vw) to scale down to fit the 370px interior (390px total - 20px border)
        // This ensures the border is visible and content doesn't overflow.
        setPcScale(370 / window.innerWidth);
      } else {
        setPcScale(1);
      }
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const fetchArticles = async () => {
    setIsFetching(true);
    try {
      const res = await axios.get('/api/articles');
      if (res.data.length === 0) {
        setShowSetupGuide(true);
      }
      setArticles(res.data);
    } catch (err) {
      console.error('Failed to fetch articles');
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchArticles();

    // SSE Setup
    const eventSource = new EventSource('/api/events');

    eventSource.onmessage = (event) => {
      if (event.data === 'update') {
        console.log('Received SSE update, fetching new articles...');
        showToast('发现新内容，正在同步...');
        fetchArticles();
      }
    };

    eventSource.onerror = (err) => {
      console.error('EventSource failed:', err);
      eventSource.close();
      // Retry after some time
      setTimeout(() => {
        window.location.reload();
      }, 5000);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const handleRefresh = async () => {
    setIsFetching(true);
    showToast('正在扫描最新资讯...');
    try {
      // Trigger a new pipeline run
      await axios.post('/api/trigger');
      // Initial fetch to show current state
      await fetchArticles();
      showToast('扫描任务已提交');
    } catch (err) {
      console.error('Failed to trigger refresh');
      showToast('扫描启动失败');
      setIsFetching(false);
    }
  };

  const handleClearArticles = async () => {
    if (window.confirm('确定要清空所有文章吗？')) {
      try {
        await axios.post('/api/articles/clear');
        setArticles([]);
        showToast('所有资讯已清空');
      } catch (err) {
        console.error('Failed to clear articles');
        showToast('清空失败');
      }
    }
  };

  const filteredArticles = articles
    .filter(a => searchQuery === '' || a.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-start sm:py-[40px]">
      {/* Mobile Frame - Managed by CSS to stay fixed on PC */}
      <div className="mobile-frame keep-px">
        {/* Interior Scale Wrapper - Scales down the oversized VW content to fit the 390px frame on PC */}
        <div
          className="flex-1 flex flex-col h-full origin-top-left"
          style={pcScale !== 1 ? {
            width: `${(1 / pcScale) * (390 - 20) / 390 * 100}%`, // Match the 370px target more precisely
            height: `${(1 / pcScale) * 100}%`,
            transform: `scale(${pcScale})`,
            position: 'absolute',
            top: '10px',
            left: '10px',
          } : { position: 'relative', width: '100%', height: '100%' }}
        >
          {/* Status Bar */}
          <div className="h-[44px] bg-white flex items-center justify-between px-[12px] text-[14px] font-semibold text-slate-900 flex-shrink-0">
            <span>9:41</span>
            <div className="flex gap-[6px] items-center">
              <div className="flex gap-[2px]">
                <div className="w-[6px] h-[6px] bg-slate-900 rounded-full"></div>
                <div className="w-[6px] h-[6px] bg-slate-900 rounded-full"></div>
                <div className="w-[6px] h-[6px] bg-slate-900 rounded-full"></div>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto bg-white custom-scrollbar">
            {/* Header */}
            <div className="px-[12px] pt-[12px] pb-[16px]">
              <div className="flex items-center justify-between mb-[24px]">
                <h1 className="text-[28px] font-bold text-[#1E293B] tracking-tight">探索</h1>
                <div className="flex items-center gap-[16px] text-slate-400">
                  <button onClick={() => setShowSettings(true)} className="hover:text-blue-600 transition-colors">
                    <Settings className="w-[20px] h-[20px]" />
                  </button>
                  <button onClick={handleClearArticles} className="hover:text-red-500 transition-colors">
                    <Trash2 className="w-[20px] h-[20px]" />
                  </button>
                  <button
                    onClick={handleRefresh}
                    disabled={isFetching}
                    className={`hover:text-blue-500 transition-all ${isFetching ? 'text-blue-500 opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <RefreshCw className={`w-[20px] h-[20px] ${isFetching ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative mb-[24px]">
                <Search className="absolute left-[16px] top-1/2 -translate-y-1/2 text-slate-400 w-[18px] h-[18px]" />
                <input
                  type="text"
                  placeholder="搜索..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-[44px] pr-[16px] py-[12px] bg-[#F1F5F9] border-none rounded-[16px] text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Hot Topics Header */}
            <div className="px-[12px] mb-[16px] border-t border-slate-100 pt-[20px]">
              <h2 className="text-[14px] font-semibold text-slate-400 mb-[16px]">热门话题</h2>
            </div>

            {/* Article Cards */}
            <div className="px-[12px] pb-[32px] space-y-[16px]">
              {filteredArticles.map(article => (
                <div key={article.id} className="bg-white rounded-[24px] p-[20px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-50 hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)] transition-all duration-300">
                  <div className="flex items-start gap-[16px]">
                    {/* Category Avatar */}
                    <div className={`w-[48px] h-[48px] rounded-[16px] flex-shrink-0 flex items-center justify-center text-white font-black text-[20px] shadow-lg transition-transform hover:scale-105 ${article.aiCategory === 'S' ? 'bg-[#EF4444]' :
                      article.aiCategory === 'A' ? 'bg-[#F59E0B]' :
                        article.aiCategory === 'B' ? 'bg-[#3B82F6]' :
                          'bg-[#64748B]'
                      }`}>
                      {article.aiCategory}
                    </div>

                    {/* Text Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-[8px] mb-[4px]">
                        <h3 className="font-extrabold text-[#1E293B] text-[16px] leading-tight line-clamp-2">
                          {article.title}
                        </h3>
                        {article.aiCategory === 'S' && (
                          <div className="text-[#F59E0B] mt-[4px] flex-shrink-0">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                            </svg>
                          </div>
                        )}
                      </div>
                      <p className="text-[14px] text-slate-500 mb-[12px] line-clamp-2 leading-relaxed font-medium">
                        {article.aiSummary}
                      </p>
                      <div className="flex items-center gap-[8px] text-[12px] text-slate-400 font-bold">
                        <span>创建者: {article.author || 'Unknown'}</span>
                        <span className="w-[4px] h-[4px] bg-slate-300 rounded-full"></span>
                        <span>{article.aiScore}/10</span>
                      </div>
                    </div>
                  </div>

                  {/* View Details Link */}
                  <div className="mt-[16px] pt-[12px] border-t border-slate-50 flex justify-end">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-[6px] text-[14px] text-[#3B82F6] font-extrabold hover:gap-[10px] transition-all"
                    >
                      查看详情 <ExternalLink className="w-[14px] h-[14px]" />
                    </a>
                  </div>
                </div>
              ))}

              {filteredArticles.length === 0 && (
                <div className="text-center py-[48px] text-slate-400 bg-slate-50 rounded-[24px] border-[2px] border-dashed border-slate-100">
                  <Activity className="mx-auto mb-[8px] opacity-20 w-[32px] h-[32px]" />
                  <p className="text-[14px] font-medium">暂无更多精彩内容</p>
                </div>
              )}
            </div>
          </div>

          {/* Modals are now inside the scaled interior wrapper */}
          <SetupGuideModal isOpen={showSetupGuide} onOpenSettings={() => { setShowSetupGuide(false); setShowSettings(true); }} />
          <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} onSaveSuccess={() => { fetchArticles(); showToast('配置已保存'); }} />

          {/* Toast Notification */}
          {toast && (
            <div className="absolute bottom-[40px] left-0 right-0 px-[20px] flex justify-center pointer-events-none z-[2000]">
              <div className="bg-slate-900/90 backdrop-blur-md text-white px-[16px] py-[10px] rounded-[24px] text-[13px] font-bold shadow-[0_10px_40px_rgba(0,0,0,0.3)] animate-in fade-in slide-in-from-bottom-4 duration-300 max-w-[280px] break-all text-center">
                {toast.message}
              </div>
            </div>
          )}
        </div>
      </div >
    </div >
  );
}

export default App;
