import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Grid, 
  Database, 
  X, 
  Search, 
  Filter, 
  Play, 
  ChevronRight, 
  ChevronDown,
  Plus, 
  Code,
  Send,
  FileSpreadsheet,
  Presentation,
  Monitor,
  Cpu,
  Sparkles,
  ArrowRight,
  Clock,
  Paperclip,
  File,
  Loader2,
  CheckCircle2,
  Download,
  RefreshCw,
  Link as LinkIcon,
  Bot,
  Save,
  Undo,
  Redo,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Type,
  Image as ImageIcon,
  BarChart,
  Table as TableIcon,
  MoreHorizontal,
  Copy,
  Trash2,
  Edit3,
  Settings,
  ArrowLeft,
  MessageSquarePlus
} from 'lucide-react';

// --- Mock Data ---
const TEMPLATES = [
  { id: 1, name: '年度经营分析报告', type: 'PPT', tag: '分析型报告', thumbnail: '📊', color: 'bg-orange-500' },
  { id: 2, name: '月度销售数据明细', type: 'Excel', tag: '应用型报告', thumbnail: '📈', color: 'bg-green-500' },
  { id: 3, name: '行业发展趋势研究', type: 'Word', tag: '研究型报告', thumbnail: '📄', color: 'bg-blue-500' },
  { id: 4, name: '项目复盘总结', type: 'PPT', tag: '总结型报告', thumbnail: '🎨', color: 'bg-orange-500' },
  { id: 5, name: '季度财务审计', type: 'Excel', tag: '应用型报告', thumbnail: '💹', color: 'bg-green-500' },
  { id: 6, name: '竞品分析报告', type: 'PPT', tag: '分析型报告', thumbnail: '🆚', color: 'bg-purple-500' },
  { id: 7, name: '员工绩效考核表', type: 'Excel', tag: '应用型报告', thumbnail: '📋', color: 'bg-teal-500' },
];

const BUSINESS_TAGS = ['全部', '分析型报告', '应用型报告', '研究型报告', '总结型报告'];

const COMPONENTS = [
  { id: 1, name: '数据对比表格', type: '表格', data: { columns: ['维度', '去年', '今年'], rows: [['营收', 100, 120], ['利润', 20, 25]] } },
  { id: 2, name: '项目发展里程碑', type: '里程碑', data: { steps: ['启动', '设计', '开发', '发布'], current: 2 } },
  { id: 3, name: '营收走势柱状图', type: '柱状图', data: { labels: ['Q1', 'Q2', 'Q3', 'Q4'], values: [300, 450, 380, 520] } },
];

const COMPONENTS_LIB = [
    { id: 'c1', name: '文本组件', icon: <Type size={16}/>, type: 'text', instances: ['标题文本', '正文段落', '引用块'] },
    { id: 'c2', name: '图表组件', icon: <BarChart size={16}/>, type: 'chart', instances: ['柱状图', '折线图', '饼图'] },
    { id: 'c3', name: '表格组件', icon: <TableIcon size={16}/>, type: 'table', instances: ['基础表格', '透视表'] },
    { id: 'c4', name: '图片组件', icon: <ImageIcon size={16}/>, type: 'image', instances: ['单图', '图集'] },
];

const DATA_SOURCES = [
  { id: 1, name: '核心业务数据库 (MySQL)', tag: '生产库', status: 'connected', fields: ['营收', '净利润', '用户数', '订单量', '地区'] },
  { id: 2, name: '财务系统接口 (API)', tag: '财务', status: 'connected', fields: ['成本', '税费', '毛利率', '现金流'] },
  { id: 3, name: '第三方行情数据 (CSV)', tag: '外部', status: 'disconnected', fields: ['市场指数', '竞品股价', '行业增速'] },
];

const TASKS = [
  { id: 'TASK-001', name: '2024Q4 财务分析', type: 'PPT', status: '完成', time: '14:20' },
  { id: 'TASK-002', name: '1月销售日报', type: 'Excel', status: '运行中', time: '09:15' },
];

// --- Helper Components ---
const Typewriter = ({ text, onComplete, speed = 30 }) => {
  const [displayedText, setDisplayedText] = useState('');
  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index < text.length) {
        setDisplayedText((prev) => prev + text.charAt(index));
        index++;
      } else {
        clearInterval(timer);
        if (onComplete) onComplete();
      }
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed, onComplete]);
  return <span className="whitespace-pre-wrap">{displayedText}</span>;
};

// --- Main App ---
export default function App() {
  const [activeModule, setActiveModule] = useState('报告生成');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editingTemplate, setEditingTemplate] = useState(null); // { type: 'Word' | 'Excel' | 'PPT', ... }

  // Handle entering template creation mode
  const handleCreateTemplate = (type) => {
      setEditingTemplate({ type, name: `未命名${type}模板`, components: [] });
      setSidebarOpen(false); // Collapse sidebar
  };

  const handleExitEditor = () => {
      setEditingTemplate(null);
      setSidebarOpen(true); // Restore sidebar
      setActiveModule('模板中心');
  };

  const renderContent = () => {
    if (editingTemplate) {
        return <TemplateEditor template={editingTemplate} onExit={handleExitEditor} />;
    }

    switch (activeModule) {
      case '报告生成': return <ReportGenerationModule />;
      case '模板中心': return <TemplateCenterModule onCreate={handleCreateTemplate} />;
      case '组件中心': return <ComponentCenterModule />;
      case '数据源中心': return <DataSourceModule />;
      default: return <ReportGenerationModule />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden selection:bg-indigo-100 selection:text-indigo-900">
      {/* Sidebar / Drawer */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-0 border-r-0'} transition-all duration-300 bg-white border-r border-slate-200 flex flex-col shadow-sm z-20 overflow-hidden`}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-100 min-w-64">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center text-white font-bold shrink-0 shadow-md shadow-indigo-200">S</div>
          <span className="font-bold text-lg tracking-tight truncate">
            <span className="text-slate-700">Smart</span>
            <span className="text-indigo-600">Report</span>
          </span>
        </div>
        
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto min-w-64">
          {/* New Conversation Button */}
          <div className="mb-6 px-1">
            <button
                onClick={() => setActiveModule('报告生成')}
                className={`w-full flex items-center justify-center gap-2 p-3 rounded-xl transition-all duration-300 shadow-sm font-bold ${
                    activeModule === '报告生成' 
                    ? 'bg-indigo-600 text-white shadow-indigo-200 ring-2 ring-offset-2 ring-indigo-600' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
                <MessageSquarePlus size={20} />
                <span className="text-sm">新对话</span>
            </button>
          </div>

          {[
            { id: '模板中心', icon: <LayoutDashboard size={18} /> },
            { id: '组件中心', icon: <Grid size={18} /> },
            { id: '数据源中心', icon: <Database size={18} /> },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group mb-1 ${
                activeModule === item.id ? 'bg-indigo-50 text-indigo-600 font-medium' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className={`transition-transform duration-200 ${activeModule === item.id ? 'scale-110' : 'group-hover:scale-110'}`}>
                {item.icon}
              </div>
              <span className="text-sm">{item.id}</span>
            </button>
          ))}
          
           {/* Task History in Sidebar */}
            <div className="mt-8 pt-6 border-t border-slate-100 px-1">
               <div className="px-3 mb-4 flex items-center justify-between">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">任务记录</h4>
                  <Clock size={12} className="text-slate-300" />
               </div>
               <div className="space-y-1">
                  {TASKS.map(task => (
                    <div key={task.id} className="px-3 py-2.5 rounded-lg hover:bg-slate-50 cursor-pointer group transition-colors border border-transparent hover:border-slate-100">
                        <div className="flex justify-between items-start mb-1">
                            <span className="text-xs font-semibold text-slate-700 truncate max-w-[120px]">{task.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{task.time}</span>
                        </div>
                        <div className="flex items-center justify-between">
                             <div className="flex items-center gap-1.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${task.status === '完成' ? 'bg-emerald-500' : 'bg-indigo-500 animate-pulse'}`} />
                                <span className="text-[10px] text-slate-500">{task.status}</span>
                            </div>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded border ${
                                task.type === 'PPT' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-green-50 text-green-600 border-green-100'
                            }`}>{task.type}</span>
                        </div>
                    </div>
                  ))}
               </div>
            </div>
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative bg-slate-50">
        {renderContent()}
      </main>
    </div>
  );
}

// ==========================================
// MODULE 1: Template Editor (Word/Excel/PPT)
// ==========================================
function TemplateEditor({ template, onExit }) {
    const [components, setComponents] = useState([]);
    const [selectedCompId, setSelectedCompId] = useState(null);
    const [editPanelOpen, setEditPanelOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('开始'); // Ribbon tab

    const editorRef = useRef(null);

    // Add a component
    const addComponent = (libComp) => {
        const newComp = {
            id: Date.now(),
            type: libComp.type,
            name: libComp.name,
            x: template.type === 'PPT' ? 300 : 50, // Center-ish for PPT
            y: template.type === 'PPT' ? 200 : 100,
            width: 200,
            height: 120,
            content: { text: '', dataSourceId: null, fields: [], instanceType: libComp.instances[0] }
        };
        
        // Context-aware insertion logic
        if (template.type === 'Excel') {
             // Simulating row insertion visual cue
             newComp.y += 20; 
        }

        setComponents([...components, newComp]);
        setSelectedCompId(newComp.id);
    };

    const updateComponent = (id, newData) => {
        setComponents(components.map(c => c.id === id ? { ...c, ...newData } : c));
    };

    const deleteComponent = (id) => {
        setComponents(components.filter(c => c.id !== id));
        if (selectedCompId === id) {
            setSelectedCompId(null);
            setEditPanelOpen(false);
        }
    };

    const duplicateComponent = (comp) => {
        const newComp = { ...comp, id: Date.now(), x: comp.x + 20, y: comp.y + 20 };
        setComponents([...components, newComp]);
        setSelectedCompId(newComp.id);
    };

    // --- Renderers ---
    
    // 1. Toolbar (Ribbon)
    const renderToolbar = () => {
        // Dynamic Header Color based on File Type (Office Brand Colors)
        const headerColor = template.type === 'Word' ? 'bg-blue-600' :
                            template.type === 'Excel' ? 'bg-green-600' :
                            'bg-red-600';

        return (
            <div className="bg-white border-b border-slate-200 flex flex-col shrink-0">
                {/* Title Bar */}
                <div className={`h-10 flex items-center justify-between px-4 ${headerColor} text-white transition-colors duration-300`}>
                    <div className="flex items-center gap-3">
                        <button onClick={onExit} className="p-1 hover:bg-white/20 rounded-lg transition-colors"><ArrowLeft size={18}/></button>
                        <span className="font-bold text-sm flex items-center gap-2">
                            {template.type === 'Word' ? <FileText size={14}/> : template.type === 'Excel' ? <FileSpreadsheet size={14}/> : <Presentation size={14}/>} 
                            {template.name}
                        </span>
                        <span className="text-[10px] bg-white/20 px-2 rounded-sm">正在编辑</span>
                    </div>
                    <div className="flex gap-2">
                        <button className="p-1.5 hover:bg-white/20 rounded"><Save size={16}/></button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex px-4 pt-2 gap-6 text-sm border-b border-slate-100">
                    {['开始', '插入', '页面布局', '引用', '审阅', '视图'].map(tab => (
                        <button 
                            key={tab} 
                            onClick={() => setActiveTab(tab)}
                            className={`pb-2 border-b-2 font-medium transition-colors ${activeTab === tab ? `border-${template.type === 'Word' ? 'blue' : template.type === 'Excel' ? 'green' : 'red'}-600 text-${template.type === 'Word' ? 'blue' : template.type === 'Excel' ? 'green' : 'red'}-600` : 'border-transparent text-slate-600 hover:text-slate-800'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Tool Actions */}
                <div className="h-14 flex items-center px-4 gap-4 bg-slate-50/50">
                    {/* Common Tools */}
                    <div className="flex gap-1 pr-4 border-r border-slate-200">
                        <button className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><Undo size={18}/></button>
                        <button className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><Redo size={18}/></button>
                    </div>
                    
                    {activeTab === '开始' && (
                        <div className="flex gap-4">
                            <div className="flex gap-1 items-center">
                                <button className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><Bold size={16}/></button>
                                <button className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><Italic size={16}/></button>
                                <button className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><Underline size={16}/></button>
                            </div>
                            <div className="w-px h-8 bg-slate-200 my-auto"/>
                            <div className="flex gap-1 items-center">
                                <button className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><AlignLeft size={16}/></button>
                                <button className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><AlignCenter size={16}/></button>
                                <button className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><AlignRight size={16}/></button>
                            </div>
                        </div>
                    )}

                    {/* Insert Component Trigger */}
                    <div className="ml-auto flex items-center gap-2">
                        <span className="text-xs text-slate-400 font-bold uppercase mr-2">智能组件</span>
                        {COMPONENTS_LIB.map(comp => (
                            <button 
                                key={comp.id}
                                onClick={() => addComponent(comp)}
                                className={`flex flex-col items-center justify-center p-1.5 rounded-lg text-slate-600 transition-all gap-0.5 w-14 hover:bg-slate-200`}
                            >
                                {comp.icon}
                                <span className="text-[10px] scale-90">{comp.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    // 2. Editor Canvas
    const renderCanvas = () => {
        return (
            <div className="flex-1 bg-slate-100 overflow-auto relative flex justify-center p-8" ref={editorRef}>
                {/* Canvas Background based on Type */}
                <div 
                    className={`relative bg-white shadow-lg transition-all ${
                        template.type === 'PPT' ? 'w-[960px] h-[540px] mt-10' : 
                        template.type === 'Excel' ? 'w-full h-full max-w-5xl bg-grid-slate-100' : 
                        'w-[800px] min-h-[1100px] px-12 py-12' // Word
                    }`}
                >
                    {/* Mock Content */}
                    {template.type === 'Word' && (
                        <div className="space-y-4 select-none pointer-events-none opacity-30">
                            <div className="h-8 bg-slate-800 w-1/3 mb-8"/>
                            <div className="space-y-2">
                                <div className="h-3 bg-slate-300 w-full"/>
                                <div className="h-3 bg-slate-300 w-full"/>
                                <div className="h-3 bg-slate-300 w-5/6"/>
                            </div>
                            <div className="space-y-2 pt-4">
                                <div className="h-3 bg-slate-300 w-full"/>
                                <div className="h-3 bg-slate-300 w-4/5"/>
                            </div>
                        </div>
                    )}
                    {template.type === 'Excel' && (
                        <div className="grid grid-cols-12 grid-rows-20 gap-px bg-slate-200 border-t border-l border-slate-200 select-none pointer-events-none">
                             {Array.from({length: 200}).map((_, i) => <div key={i} className="bg-white min-h-[30px]"/>)}
                        </div>
                    )}
                    {template.type === 'PPT' && (
                        <div className="absolute inset-0 flex items-center justify-center select-none pointer-events-none">
                            <span className="text-slate-200 text-6xl font-black opacity-20">SLIDE 1</span>
                        </div>
                    )}

                    {/* Render Components */}
                    {components.map(comp => (
                        <DraggableComponent 
                            key={comp.id} 
                            comp={comp} 
                            isSelected={selectedCompId === comp.id}
                            onSelect={() => { setSelectedCompId(comp.id); }}
                            onUpdate={(pos) => updateComponent(comp.id, pos)}
                            onDelete={() => deleteComponent(comp.id)}
                            onDuplicate={() => duplicateComponent(comp)}
                            onEdit={() => setEditPanelOpen(true)}
                            templateType={template.type}
                        />
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col h-full bg-slate-100 relative">
            {renderToolbar()}
            <div className="flex-1 flex overflow-hidden">
                {/* PPT has a thumbnails sidebar */}
                {template.type === 'PPT' && (
                    <div className="w-48 bg-white border-r border-slate-200 p-4 space-y-4 shrink-0 overflow-y-auto">
                         {[1, 2, 3].map(i => (
                             <div key={i} className={`aspect-video bg-slate-50 border rounded-lg shadow-sm ${i === 1 ? 'ring-2 ring-indigo-500' : ''} flex items-center justify-center text-xs text-slate-400`}>
                                 {i}
                             </div>
                         ))}
                    </div>
                )}
                
                {renderCanvas()}

                {/* Right Edit Panel */}
                {editPanelOpen && selectedCompId && (
                    <EditPanel 
                        comp={components.find(c => c.id === selectedCompId)} 
                        onClose={() => setEditPanelOpen(false)}
                        onUpdate={(data) => updateComponent(selectedCompId, { content: { ...components.find(c => c.id === selectedCompId).content, ...data } })}
                    />
                )}
            </div>
        </div>
    );
}

// --- Draggable Component Wrapper ---
const DraggableComponent = ({ comp, isSelected, onSelect, onUpdate, onDelete, onDuplicate, onEdit, templateType }) => {
    // Simple drag simulation
    const handleDragEnd = (e) => {
        // In a real app, calculate delta. Here just nudging for effect or relying on click to select.
        onSelect();
    };

    // Excel Special Visual: Insert Row Indicator
    const isExcel = templateType === 'Excel';

    return (
        <div 
            className={`absolute group cursor-move transition-shadow ${isSelected ? 'z-50' : 'z-10'}`}
            style={{ 
                left: comp.x, 
                top: comp.y, 
                width: comp.width, 
                height: comp.height 
            }}
            onClick={(e) => { e.stopPropagation(); onSelect(); }}
            draggable
            onDragEnd={(e) => {
                // Mock movement calculation
                if(e.clientX !== 0) {
                     // Get editor offset - simplified
                     onUpdate({ x: e.clientX - 300, y: e.clientY - 150 });
                }
            }}
        >
            {/* Component Body */}
            <div className={`w-full h-full bg-white border-2 rounded-lg flex flex-col items-center justify-center relative overflow-hidden shadow-sm ${isSelected ? 'border-indigo-500 ring-4 ring-indigo-500/10' : 'border-slate-300 hover:border-indigo-300'}`}>
                {/* Excel Row Insertion Visual */}
                {isExcel && (
                    <div className="absolute -left-full -right-full top-1/2 h-px bg-indigo-400 border-t border-dashed border-indigo-200 pointer-events-none opacity-0 group-hover:opacity-100 flex items-center justify-center">
                        <span className="bg-indigo-100 text-indigo-600 text-[9px] px-1 rounded">插入行</span>
                    </div>
                )}

                <div className="text-indigo-600 mb-1">{
                    comp.type === 'chart' ? <BarChart size={24}/> : 
                    comp.type === 'table' ? <TableIcon size={24}/> : <Type size={24}/>
                }</div>
                <span className="text-xs font-bold text-slate-600">{comp.name}</span>
                {comp.content.instanceType && <span className="text-[9px] text-slate-400">{comp.content.instanceType}</span>}
                
                {/* Content Preview */}
                <div className="mt-1 px-2 text-[8px] text-slate-400 text-center line-clamp-2">
                    {comp.content.text || "未配置内容"}
                </div>
            </div>

            {/* Floating Action Menu */}
            {isSelected && (
                <div className="absolute -top-10 left-0 flex gap-1 bg-slate-800 text-white p-1 rounded-lg shadow-xl animate-in fade-in slide-in-from-bottom-2">
                    <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="p-1.5 hover:bg-white/20 rounded text-[10px] font-medium flex items-center gap-1">
                        <Edit3 size={12}/> 编辑
                    </button>
                    <div className="w-px h-3 bg-white/20 my-auto"/>
                    <button onClick={(e) => { e.stopPropagation(); onDuplicate(); }} className="p-1.5 hover:bg-white/20 rounded" title="重复">
                        <Copy size={12}/>
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1.5 hover:bg-red-500/80 rounded" title="删除">
                        <Trash2 size={12}/>
                    </button>
                </div>
            )}
        </div>
    );
};

// --- Edit Panel (Right Sidebar) ---
const EditPanel = ({ comp, onClose, onUpdate }) => {
    const [localText, setLocalText] = useState(comp.content.text || "");
    const [selectedSource, setSelectedSource] = useState(comp.content.dataSourceId);
    const [selectedFields, setSelectedFields] = useState(comp.content.fields || []);
    
    // Find lib definition to get instances
    const libDef = COMPONENTS_LIB.find(c => c.type === comp.type);
    const sourceData = DATA_SOURCES.find(s => s.id === parseInt(selectedSource));

    // Handle data source change
    const handleSourceChange = (e) => {
        const newSourceId = e.target.value;
        setSelectedSource(newSourceId);
        setSelectedFields([]); // Clear fields on source change
        onUpdate({ dataSourceId: newSourceId, fields: [] });
    };

    const addField = (field) => {
        const newFields = [...selectedFields, field];
        setSelectedFields(newFields);
        onUpdate({ fields: newFields });
        // Append field tag visual to text (simulated)
        setLocalText(prev => prev + ` [${field}] `); 
        onUpdate({ text: localText + ` [${field}] ` });
    };

    const removeField = (index) => {
        const newFields = [...selectedFields];
        newFields.splice(index, 1);
        setSelectedFields(newFields);
        onUpdate({ fields: newFields });
    };

    return (
        <div className="w-80 bg-white border-l border-slate-200 flex flex-col shadow-2xl z-20 shrink-0">
            <div className="h-14 border-b flex items-center justify-between px-6 bg-slate-50/50">
                <span className="font-bold text-slate-800 flex items-center gap-2">
                    <Settings size={16}/> 组件属性
                </span>
                <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded"><X size={18}/></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* 1. Component Type Info (Read-onlyish) */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">组件类型</label>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 border rounded-xl">
                        <div className="p-2 bg-white rounded-lg shadow-sm text-indigo-600">{libDef?.icon}</div>
                        <div>
                            <div className="font-bold text-sm text-slate-700">{comp.name}</div>
                            <div className="text-xs text-slate-400">ID: {comp.id}</div>
                        </div>
                    </div>
                </div>

                {/* 2. Instance Selector */}
                {libDef?.instances && (
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">组件样式</label>
                        <select 
                            className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={comp.content.instanceType}
                            onChange={(e) => onUpdate({ instanceType: e.target.value })}
                        >
                            {libDef.instances.map(ins => <option key={ins} value={ins}>{ins}</option>)}
                        </select>
                    </div>
                )}

                {/* 3. Data Source */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">数据源</label>
                    <select 
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={selectedSource || ''}
                        onChange={handleSourceChange}
                    >
                        <option value="">选择数据源...</option>
                        {DATA_SOURCES.map(ds => (
                            <option key={ds.id} value={ds.id}>{ds.name}</option>
                        ))}
                    </select>
                </div>

                {/* 4. Fields (If source selected) */}
                {sourceData && (
                    <div className="space-y-2 animate-in slide-in-from-top-2">
                         <label className="text-xs font-bold text-slate-500 uppercase flex justify-between">
                            可用字段 <span className="text-[10px] font-normal normal-case text-indigo-500">点击添加</span>
                         </label>
                         <div className="flex flex-wrap gap-2">
                             {sourceData.fields.map(field => (
                                 <button 
                                    key={field}
                                    onClick={() => addField(field)}
                                    className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 rounded-lg text-xs transition-colors"
                                 >
                                    {field}
                                 </button>
                             ))}
                         </div>
                    </div>
                )}

                {/* 5. Prompt / Content Editor with Tags */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">内容配置</label>
                    <div className="w-full min-h-[120px] p-3 bg-white border border-slate-200 rounded-xl text-sm focus-within:ring-2 focus-within:ring-indigo-500 transition-shadow">
                        {/* Visual representation of tags mixed with text */}
                        <div className="flex flex-wrap gap-1.5 mb-2">
                            {selectedFields.map((f, i) => (
                                <span key={i} className="flex items-center gap-1 bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded text-xs border border-indigo-100">
                                    {f}
                                    <button onClick={() => removeField(i)} className="hover:text-indigo-900"><X size={10}/></button>
                                </span>
                            ))}
                        </div>
                        <textarea 
                            className="w-full h-24 outline-none resize-none text-slate-600 placeholder-slate-300 text-sm"
                            placeholder="输入提示词文本，或从上方选择字段插入..."
                            value={localText}
                            onChange={(e) => {
                                setLocalText(e.target.value);
                                onUpdate({ text: e.target.value });
                            }}
                        />
                    </div>
                    <p className="text-[10px] text-slate-400">提示：字段标签代表动态数据，生成报告时会被替换。</p>
                </div>
            </div>
        </div>
    );
};

// ==========================================
// MODULE 2: Report Generation (Chat Interface)
// ==========================================
function ReportGenerationModule() {
  const [viewState, setViewState] = useState('initial'); // 'initial' | 'chat'
  const [fileType, setFileType] = useState(null); 
  const [selectedTag, setSelectedTag] = useState('全部'); // NEW: Tag state
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [inputText, setInputText] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState([]);
  
  const [messages, setMessages] = useState([]);
  const [previewContent, setPreviewContent] = useState(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(false);

  const AI_THOUGHTS = "正在解析用户意图...\n识别关键实体：'华东大区', '销售数据', '利润率'\n正在连接数据源: 核心业务数据库(MySQL)...\n执行 SQL 查询: SELECT * FROM sales_2024_q4 WHERE region='East'...\n数据提取完成，共 12,405 条记录\n正在生成分析大纲...";
  const AI_FINAL_ANSWER = "根据您的需求，我已完成了2024年第四季度华东大区的销售数据分析报告。\n\n**核心发现：**\n1. **总营收增长**：本季度总营收达到 ¥1.2 亿，同比增长 15%。\n2. **利润率波动**：尽管营收增长，但净利润率下降了 2.5个百分点，主要归因于双十一期间的高额营销投入。\n3. **渠道表现**：线上渠道占比首次突破 60%，成为主要增长引擎。\n\n详细的数据图表和完整报告已为您生成，请查看下方文档卡片。";

  const handleRun = () => {
    if (!inputText && !selectedTemplate && uploadedFiles.length === 0) return;
    setViewState('chat');
    const userMsg = {
        id: Date.now(),
        role: 'user',
        content: inputText,
        files: [...uploadedFiles],
        template: selectedTemplate,
        fileType: fileType
    };
    setMessages([userMsg]);
    setInputText("");
    setUploadedFiles([]);
    setFileType(null);
    setSelectedTemplate(null);

    setTimeout(() => {
        setMessages(prev => [...prev, {
            id: Date.now() + 1,
            role: 'ai',
            status: 'thinking',
            thoughtContent: '',
            finalContent: '',
            artifacts: [],
            finalArtifacts: []
        }]);
    }, 500);
  };

  const handleFollowUpSend = () => {
     if (!inputText) return;
     const userMsg = {
        id: Date.now(),
        role: 'user',
        content: inputText,
        files: [...uploadedFiles]
     };
     setMessages(prev => [...prev, userMsg]);
     setInputText("");
     setUploadedFiles([]);

     setTimeout(() => {
        setMessages(prev => [...prev, {
            id: Date.now() + 1,
            role: 'ai',
            status: 'thinking',
            thoughtContent: '',
            finalContent: '',
            artifacts: [],
            finalArtifacts: []
        }]);
     }, 500);
  }

  const resetTask = () => {
      setViewState('initial');
      setMessages([]);
      setPreviewContent(null);
      setIsSidebarVisible(false);
  };

  const toggleFileType = (type) => {
    setFileType(fileType === type ? null : type);
  };

  const handleFileUpload = () => {
    const newFile = { id: Date.now(), name: `参考文档_${uploadedFiles.length + 1}.docx`, size: '0.5MB' };
    setUploadedFiles([...uploadedFiles, newFile]);
  };

  const removeFile = (id) => {
    setUploadedFiles(uploadedFiles.filter(f => f.id !== id));
  };

  const openPreview = useCallback((doc) => {
      setPreviewContent(doc);
      setIsSidebarVisible(true);
  }, []);

  // Updated filter logic with Tags
  const filteredTemplates = TEMPLATES.filter(t => {
      const typeMatch = fileType ? t.type === fileType : true;
      const tagMatch = selectedTag === '全部' ? true : t.tag === selectedTag;
      return typeMatch && tagMatch;
  });

  return (
    <div className="flex flex-1 h-full relative overflow-hidden bg-[#F8FAFC]">
      <div className={`absolute inset-0 transition-transform duration-500 ease-in-out flex flex-col items-center justify-start p-6 sm:p-12 overflow-y-auto ${viewState === 'initial' ? 'translate-y-0 opacity-100 z-10' : '-translate-y-full opacity-0 z-0'}`}>
         <div className="w-full max-w-4xl flex flex-col items-center">
            <div className="text-center mb-8 space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 mb-2 shadow-sm"><Sparkles size={24} /></div>
                <h2 className="text-3xl font-bold text-slate-800 tracking-tight">今天想生成什么报告？</h2>
            </div>
            <div className="w-full bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden transition-all duration-300 focus-within:ring-4 focus-within:ring-indigo-100 focus-within:border-indigo-300">
                {(fileType || uploadedFiles.length > 0 || selectedTemplate) && (
                    <div className="px-6 pt-5 pb-0 flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-1">
                        {fileType && (
                            <div className="flex items-center gap-1.5 bg-indigo-50 text-indigo-700 pl-3 pr-2 py-1 rounded-lg text-xs font-bold border border-indigo-100">
                                {fileType === 'PPT' ? <Presentation size={12}/> : fileType === 'Excel' ? <FileSpreadsheet size={12}/> : <FileText size={12}/>}
                                {fileType}
                                <button onClick={() => setFileType(null)} className="p-0.5 hover:bg-indigo-100 rounded transition-colors"><X size={12}/></button>
                            </div>
                        )}
                        {selectedTemplate && (
                            <div className="flex items-center gap-1.5 bg-orange-50 text-orange-700 pl-3 pr-2 py-1 rounded-lg text-xs font-bold border border-orange-100">
                                <LayoutDashboard size={12}/>模板: {selectedTemplate.name}
                                <button onClick={() => setSelectedTemplate(null)} className="p-0.5 hover:bg-orange-100 rounded transition-colors"><X size={12}/></button>
                            </div>
                        )}
                        {uploadedFiles.map(file => (
                            <div key={file.id} className="flex items-center gap-1.5 bg-slate-100 text-slate-700 pl-3 pr-2 py-1 rounded-lg text-xs font-medium border border-slate-200">
                                <FileSpreadsheet size={12} className="text-slate-400"/>{file.name}
                                <button onClick={() => removeFile(file.id)} className="p-0.5 hover:bg-slate-200 rounded transition-colors"><X size={12}/></button>
                            </div>
                        ))}
                    </div>
                )}
                <textarea 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="w-full px-6 py-5 min-h-[120px] text-base text-slate-700 placeholder-slate-400 outline-none resize-none bg-transparent leading-relaxed" 
                    placeholder="描述您的需求，例如：&#10;“帮我分析一下上个季度华东大区的销售数据，重点关注利润率变化...”"
                />
                <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <button onClick={handleFileUpload} className="flex items-center gap-2 px-3 py-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all text-sm font-medium"><Paperclip size={18} /> <span className="hidden sm:inline">上传文件</span></button>
                    </div>
                    <button disabled={(!inputText && !selectedTemplate && uploadedFiles.length === 0)} onClick={handleRun} className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${(inputText || selectedTemplate || uploadedFiles.length > 0) ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}><span>运行任务</span> <ArrowRight size={16} /></button>
                </div>
            </div>
            <div className="w-full mt-10">
                {/* File Type Filters */}
                <div className="flex justify-center mb-6 gap-4">
                    {['Excel', 'PPT', 'Word'].map(type => (
                        <button key={type} onClick={() => toggleFileType(type)} className={`flex items-center gap-2 px-6 py-3 rounded-2xl border transition-all duration-200 group relative overflow-hidden ${fileType === type ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600 hover:shadow-sm'}`}>
                            {type === 'PPT' ? <Presentation size={18} /> : type === 'Excel' ? <FileSpreadsheet size={18}/> : <FileText size={18}/>}<span className="font-bold">{type}</span>
                        </button>
                    ))}
                </div>

                {/* NEW: Filter Chips for Tags */}
                <div className="flex justify-center mb-8 gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {BUSINESS_TAGS.map(tag => (
                        <button
                            key={tag}
                            onClick={() => setSelectedTag(tag)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all whitespace-nowrap ${
                                selectedTag === tag 
                                ? 'bg-slate-800 text-white border-slate-800 shadow-md' 
                                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                            }`}
                        >
                            {tag}
                        </button>
                    ))}
                </div>

                {/* Template Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 pb-12">
                    {filteredTemplates.map(t => (
                        <div key={t.id} onClick={() => setSelectedTemplate(t)} className={`relative bg-white border rounded-2xl p-4 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 ${selectedTemplate?.id === t.id ? 'ring-2 ring-indigo-500 border-transparent shadow-md bg-indigo-50/10' : 'border-slate-200 hover:border-indigo-200'}`}>
                            <div className="flex items-start gap-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-sm ${t.color} bg-opacity-10 shrink-0`}>{t.thumbnail}</div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-bold text-slate-700 truncate mb-1">{t.name}</h4>
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-50 text-slate-400 border border-slate-100">{t.tag}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                    {filteredTemplates.length === 0 && (
                        <div className="col-span-full py-12 text-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                            未找到符合条件的模板
                        </div>
                    )}
                </div>
            </div>
         </div>
      </div>

      <div className={`absolute inset-0 transition-transform duration-500 ease-in-out flex flex-row ${viewState === 'chat' ? 'translate-y-0 opacity-100 z-20' : 'translate-y-full opacity-0 z-0'}`}>
          <div className={`flex-1 flex flex-col h-full transition-all duration-300 ${isSidebarVisible ? 'mr-0' : 'mr-0'}`}>
              <div className="h-16 border-b bg-white/80 backdrop-blur flex items-center justify-between px-6 shrink-0 z-10">
                  <div className="flex items-center gap-3">
                      <button onClick={resetTask} className="p-2 -ml-2 hover:bg-slate-100 rounded-lg text-slate-500"><ArrowRight className="rotate-180" size={18}/></button>
                      <h3 className="font-bold text-slate-800">报告生成任务 #20240118-01</h3>
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-medium">进行中</span>
                  </div>
              </div>
              <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-8 scroll-smooth">
                  {messages.map((msg, index) => (
                      <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in slide-in-from-bottom-2 duration-500`}>
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'ai' ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                              {msg.role === 'ai' ? <Bot size={20} /> : <div className="font-bold">U</div>}
                          </div>
                          <div className={`flex flex-col gap-2 max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                              {msg.role === 'user' && (
                                  <div className="bg-white border border-slate-200 px-5 py-3 rounded-2xl rounded-tr-none shadow-sm text-slate-700 whitespace-pre-wrap">
                                      {msg.content}
                                      {msg.files && msg.files.length > 0 && (
                                          <div className="mt-2 space-y-1">
                                              {msg.files.map(f => <div key={f.id} className="flex items-center gap-2 text-xs bg-slate-50 px-2 py-1.5 rounded border border-slate-100 text-slate-500"><Paperclip size={12}/> {f.name}</div>)}
                                          </div>
                                      )}
                                  </div>
                              )}
                              {msg.role === 'ai' && (
                                  <div className="w-full space-y-4">
                                      <AIResponseBubble thoughts={AI_THOUGHTS} finalAnswer={AI_FINAL_ANSWER} onArtifactClick={openPreview}/>
                                  </div>
                              )}
                          </div>
                      </div>
                  ))}
                  <div className="h-20" />
              </div>
              <div className="p-4 sm:p-6 bg-white border-t border-slate-200 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)] z-20">
                  <div className="max-w-4xl mx-auto flex gap-4 items-end">
                      <button onClick={resetTask} className="flex flex-col items-center justify-center w-16 h-[52px] rounded-xl border border-dashed border-slate-300 text-slate-400 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all text-[10px] gap-1 shrink-0"><Plus size={18} />新建任务</button>
                      <div className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl flex items-center px-4 py-2 focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-300 transition-all">
                           <button onClick={handleFileUpload} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"><Paperclip size={18} /></button>
                           <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"><LinkIcon size={18} /></button>
                           <input className="flex-1 bg-transparent border-none outline-none px-2 py-2 text-sm text-slate-700 placeholder-slate-400" placeholder="继续对话，您可以要求修改大纲、调整数据或重新生成..." value={inputText} onChange={(e) => setInputText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleFollowUpSend()}/>
                           <button onClick={handleFollowUpSend} disabled={!inputText} className={`p-2 rounded-xl transition-all ${inputText ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}><ArrowRight size={18} /></button>
                      </div>
                  </div>
              </div>
          </div>
          <div className={`border-l border-slate-200 bg-white shadow-xl transition-all duration-500 flex flex-col ${isSidebarVisible ? 'w-[45%]' : 'w-0 overflow-hidden'}`}>
             <div className="h-16 border-b flex items-center justify-between px-4 shrink-0 bg-slate-50/50">
                <div className="flex items-center gap-2 overflow-hidden">
                    <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-xs shrink-0">{previewContent?.type === 'img' ? 'IMG' : 'DOC'}</div>
                    <div className="flex flex-col min-w-0">
                        <span className="font-bold text-sm truncate">{previewContent?.title || '预览'}</span>
                        <span className="text-[10px] text-slate-400 truncate">只读模式</span>
                    </div>
                </div>
                <button onClick={() => setIsSidebarVisible(false)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600"><X size={18}/></button>
             </div>
             <div className="flex-1 bg-slate-100 overflow-y-auto p-8 flex justify-center items-start">
                  <div className="bg-white shadow-lg rounded-xl w-full min-h-[600px] p-12 relative animate-in zoom-in-95 duration-300">
                      {previewContent ? (
                          <div className="space-y-6">
                             <h1 className="text-2xl font-bold text-slate-800">{previewContent.title}</h1>
                             <div className="w-full h-1 bg-slate-100 rounded" />
                             <div className="space-y-4">
                                 <p className="text-slate-600 leading-relaxed">这是文档 "{previewContent.title}" 的预览内容。在真实应用中，这里将渲染 Markdown、PDF 或 Excel 表格。</p>
                                 <div className="h-40 bg-slate-50 rounded-lg border border-dashed border-slate-200 flex items-center justify-center text-slate-400">[图表占位符]</div>
                                 <p className="text-slate-600 leading-relaxed">此处展示更多详细内容...</p>
                             </div>
                          </div>
                      ) : (<div className="flex items-center justify-center h-full text-slate-300">无预览内容</div>)}
                  </div>
             </div>
          </div>
      </div>
    </div>
  );
}

// --- Helper: AI Bubble ---
function AIResponseBubble({ thoughts, finalAnswer, onArtifactClick }) {
    const [step, setStep] = useState('thinking'); 
    const [isThoughtsExpanded, setIsThoughtsExpanded] = useState(true);
    const [visibleArtifacts, setVisibleArtifacts] = useState([]);
    
    const finalCards = [
        { id: 'f1', title: '2024Q4_华东销售分析.pptx', type: 'ppt', size: '2.4MB', color: 'bg-orange-500' },
        { id: 'f2', title: '源数据_清洗后.xlsx', type: 'excel', size: '1.1MB', color: 'bg-green-500' },
        { id: 'f3', title: '分析大纲.md', type: 'doc', size: '12KB', color: 'bg-blue-500' },
    ];

    const handleThoughtComplete = useCallback(() => {
        setTimeout(() => {
            setStep('answering');
            setIsThoughtsExpanded(false); 
        }, 800);
    }, []);

    const handleAnswerComplete = useCallback(() => {
        setStep('done');
    }, []);

    useEffect(() => {
        if (step === 'thinking') {
            const timer = setTimeout(() => { setVisibleArtifacts([{ id: 't1', title: '销售数据_Raw.csv', type: 'data' }]); }, 1500);
            return () => clearTimeout(timer);
        }
    }, [step]);

    return (
        <div className="flex flex-col gap-4 w-full max-w-3xl">
            <div className={`border rounded-2xl overflow-hidden transition-all duration-300 ${isThoughtsExpanded ? 'border-indigo-100 bg-indigo-50/30' : 'border-transparent bg-transparent'}`}>
                <div onClick={() => setIsThoughtsExpanded(!isThoughtsExpanded)} className="flex items-center gap-2 px-4 py-2 cursor-pointer hover:bg-indigo-50/50 transition-colors select-none">
                    {step === 'thinking' ? <Loader2 size={14} className="animate-spin text-indigo-500"/> : <CheckCircle2 size={14} className="text-emerald-500"/>}
                    <span className="text-xs font-bold text-slate-500">{step === 'thinking' ? '思考中...' : '已完成分析'}</span>
                    <ChevronDown size={14} className={`ml-auto text-slate-400 transition-transform duration-300 ${isThoughtsExpanded ? 'rotate-180' : ''}`} />
                </div>
                {isThoughtsExpanded && (
                    <div className="px-4 pb-4 pt-1">
                        <div className="text-xs font-mono text-slate-600 leading-relaxed border-l-2 border-indigo-200 pl-3 space-y-2">
                            <Typewriter text={thoughts} speed={20} onComplete={handleThoughtComplete}/>
                            {visibleArtifacts.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2 pt-2 border-t border-indigo-100/50 animate-in fade-in slide-in-from-left-2">
                                    {visibleArtifacts.map(art => (
                                        <button key={art.id} onClick={(e) => { e.stopPropagation(); onArtifactClick(art); }} className="flex items-center gap-1.5 px-2 py-1 bg-white border border-indigo-100 rounded text-[10px] text-indigo-600 hover:text-indigo-800 hover:shadow-sm transition-all"><Database size={10} />引用: {art.title}</button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
            {step !== 'thinking' && (<div className="bg-white px-1 py-1 text-slate-800 leading-relaxed whitespace-pre-wrap animate-in fade-in duration-500"><Typewriter text={finalAnswer} speed={10} onComplete={handleAnswerComplete} /></div>)}
            {step === 'done' && (
                <div className="mt-2 animate-in slide-in-from-bottom-4 fade-in duration-700">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                        {finalCards.map(card => (
                            <div key={card.id} onClick={() => onArtifactClick(card)} className="group bg-white border border-slate-200 rounded-xl p-3 flex items-start gap-3 hover:border-indigo-400 hover:shadow-md cursor-pointer transition-all relative overflow-hidden">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white shadow-sm ${card.color} shrink-0`}>
                                    {card.type === 'ppt' ? <Presentation size={18}/> : card.type === 'excel' ? <FileSpreadsheet size={18}/> : <FileText size={18}/>}
                                </div>
                                <div className="flex-1 min-w-0 py-0.5">
                                    <h4 className="font-bold text-xs text-slate-700 truncate group-hover:text-indigo-700 mb-1">{card.title}</h4>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] text-slate-400 bg-slate-50 px-1.5 rounded">{card.type.toUpperCase()}</span>
                                        <span className="text-[10px] text-slate-400">{card.size}</span>
                                    </div>
                                </div>
                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-indigo-600"><Monitor size={14}/></button></div>
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-3">
                        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition-all"><Download size={14} /> 导出主文档 (PPT)</button>
                        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-50 hover:text-slate-800 transition-all"><Download size={14} /> 一键导出所有文件</button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ==========================================
// MODULE 3: Template Center (Wrapper + Grid)
// ==========================================
function TemplateCenterModule({ onCreate }) {
  const [showTypeMenu, setShowTypeMenu] = useState(false);
  const [selectedTag, setSelectedTag] = useState('全部'); // NEW: Tag state

  // Filter templates logic
  const filteredTemplates = TEMPLATES.filter(t => 
      selectedTag === '全部' ? true : t.tag === selectedTag
  );

  return (
    <div className="p-10 overflow-y-auto h-full bg-slate-50">
      <div className="flex justify-between items-end mb-10">
        <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">模板中心</h2>
            <p className="text-slate-500 text-sm mt-1">建立统一的品牌视觉与报告标准</p>
        </div>
        <div className="relative">
            <button onClick={() => setShowTypeMenu(!showTypeMenu)} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-bold shadow-lg shadow-indigo-100 transition-all"><Plus size={18} /> 新建模板</button>
            {showTypeMenu && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 p-2 z-10 animate-in fade-in zoom-in-95 origin-top-right">
                    {[
                        { type: 'Word', icon: <FileText size={16} className="text-blue-600"/>, label: 'Word 文档' },
                        { type: 'Excel', icon: <FileSpreadsheet size={16} className="text-green-600"/>, label: 'Excel 表格' },
                        { type: 'PPT', icon: <Presentation size={16} className="text-orange-600"/>, label: 'PPT 演示文稿' },
                    ].map(item => (
                        <button key={item.type} onClick={() => { onCreate(item.type); setShowTypeMenu(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 rounded-lg text-sm text-slate-700 font-medium transition-colors text-left">{item.icon}{item.label}</button>
                    ))}
                </div>
            )}
        </div>
      </div>
      
      <div className="mb-10 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
          <input className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all text-sm" placeholder="搜索模版名称、业务标签或类型..." />
        </div>
        
        {/* NEW: Filter Chips in Template Center */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {BUSINESS_TAGS.map(tag => (
                <button
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all whitespace-nowrap ${
                        selectedTag === tag 
                        ? 'bg-slate-800 text-white border-slate-800 shadow-md' 
                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                    }`}
                >
                    {tag}
                </button>
            ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredTemplates.map(t => (
          <div key={t.id} className="bg-white border border-slate-100 rounded-[32px] overflow-hidden hover:shadow-2xl transition-all cursor-pointer group relative">
            <div className={`h-44 flex items-center justify-center text-5xl group-hover:scale-110 transition-transform duration-700 ${t.color} bg-opacity-10`}>{t.thumbnail}</div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                 <h3 className="font-bold text-slate-800 truncate flex-1 group-hover:text-indigo-600 transition-colors">{t.name}</h3>
                 <span className={`text-[10px] px-2.5 py-1 rounded-lg uppercase font-black ml-2 ${t.type === 'PPT' ? 'bg-orange-100 text-orange-600' : t.type === 'Excel' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>{t.type}</span>
              </div>
              <div className="flex gap-2"><span className="text-[10px] bg-slate-50 text-slate-500 border border-slate-100 px-2 py-1 rounded-md font-medium">{t.tag}</span></div>
            </div>
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity"><div className="p-2 bg-white/80 backdrop-blur shadow-sm rounded-lg"><Monitor size={16} className="text-slate-400" /></div></div>
          </div>
        ))}
        {filteredTemplates.length === 0 && (
            <div className="col-span-full py-20 text-center text-slate-400 bg-slate-50/50 rounded-3xl border border-dashed border-slate-200">
                <Search size={32} className="mx-auto mb-2 opacity-20" />
                未找到符合条件的模板
            </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// MODULE 4: Component Center
// ==========================================
function ComponentCenterModule() {
  const [selectedComp, setSelectedComp] = useState(null);
  const [chatInput, setChatInput] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdate = () => {
    setIsUpdating(true);
    setTimeout(() => {
        setIsUpdating(false);
        setChatInput("");
    }, 1000);
  };

  return (
    <div className="p-10 overflow-y-auto h-full bg-slate-50">
      <div className="flex justify-between items-end mb-10">
        <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">组件中心</h2>
            <p className="text-slate-500 text-sm mt-1">在各种报告中可复用的专业可视化组件库</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all font-bold shadow-lg shadow-indigo-100"><Plus size={18} /> 新建组件</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {COMPONENTS.map(comp => (
          <div key={comp.id} className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all group">
            <div className="w-14 h-14 bg-slate-50 rounded-2xl mb-6 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-all"><Code size={28} /></div>
            <h3 className="font-bold text-lg mb-2 text-slate-800">{comp.name}</h3>
            <span className="text-xs font-bold bg-slate-100 text-slate-500 px-3 py-1 rounded-full uppercase tracking-wider">{comp.type}</span>
            <div className="mt-8 pt-8 border-t flex justify-end">
              <button onClick={() => setSelectedComp(comp)} className="text-indigo-600 hover:text-indigo-800 text-sm font-bold flex items-center gap-1 group/btn">交互预览 <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" /></button>
            </div>
          </div>
        ))}
      </div>
      {selectedComp && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-12 animate-in fade-in duration-300">
            <div className="bg-white rounded-[40px] w-full max-w-7xl h-full flex shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
                <div className="w-3/5 bg-slate-50/50 p-16 flex flex-col relative">
                    <div className="flex items-center justify-between mb-10">
                        <div className="space-y-1">
                            <h3 className="text-2xl font-bold text-slate-800">{selectedComp.name}</h3>
                            <p className="text-slate-400 text-sm">实时渲染预览</p>
                        </div>
                    </div>
                    <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-xl p-10 flex items-center justify-center relative">
                        {isUpdating && <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center z-10"><div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div></div>}
                        <div className="w-full h-full flex flex-col justify-center">
                            {selectedComp.type === '表格' ? (
                                <div className="overflow-hidden border rounded-xl">
                                    <table className="w-full text-sm">
                                        <thead><tr className="border-b bg-slate-50 text-slate-500">{selectedComp.data.columns.map(c => <th key={c} className="p-4 text-left font-bold">{c}</th>)}</tr></thead>
                                        <tbody>{selectedComp.data.rows.map((r, i) => (<tr key={i} className="border-b last:border-0 hover:bg-slate-50/50 transition-colors">{r.map((cell, ci) => <td key={ci} className="p-4 text-slate-600">{cell}</td>)}</tr>))}</tbody>
                                    </table>
                                </div>
                            ) : (<div className="text-center py-20 text-slate-300 border-4 border-dashed rounded-3xl"><Monitor size={48} className="mx-auto mb-4 opacity-20" />[{selectedComp.type} 图形逻辑渲染区]</div>)}
                        </div>
                    </div>
                </div>
                <div className="w-2/5 border-l bg-white flex flex-col">
                    <div className="p-6 border-b flex justify-between items-center bg-slate-50/50">
                        <span className="font-bold text-slate-800 uppercase tracking-widest text-xs">Configuration & AI</span>
                        <button onClick={() => setSelectedComp(null)} className="p-2 hover:bg-slate-200 rounded-xl transition-colors"><X size={20} /></button>
                    </div>
                    <div className="h-[45%] p-8 flex flex-col border-b">
                        <div className="flex items-center gap-2 mb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest"><Code size={12} /> 数据结构 (JSON)</div>
                        <div className="flex-1 bg-slate-900 rounded-2xl p-6 font-mono text-[11px] text-indigo-300 overflow-auto shadow-inner leading-relaxed"><pre className="whitespace-pre-wrap">{JSON.stringify(selectedComp.data, null, 2)}</pre></div>
                    </div>
                    <div className="h-[55%] p-8 flex flex-col bg-slate-50/30">
                        <div className="flex items-center gap-2 mb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest"><Cpu size={12} /> AI 数据提取对话</div>
                        <div className="flex-1 overflow-y-auto mb-6 space-y-4 pr-2">
                            <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm text-sm text-slate-600 leading-relaxed"><span className="text-indigo-600 font-bold block mb-1">系统助理:</span>描述您想要修改的数据或逻辑，我将为您重新生成组件结构。</div>
                        </div>
                        <div className="relative">
                            <textarea value={chatInput} onChange={(e) => setChatInput(e.target.value)} className="w-full border border-slate-200 rounded-2xl p-5 pr-14 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 resize-none shadow-sm transition-all" placeholder="输入描述，例如：新增一列'环比'..." rows={4}/>
                            <button onClick={handleUpdate} className="absolute right-4 bottom-4 p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all"><Send size={20} /></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// MODULE 5: Data Source Center
// ==========================================
function DataSourceModule() {
  return (
    <div className="p-10 h-full flex flex-col bg-slate-50">
       <div className="flex justify-between items-end mb-10">
        <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">数据源中心</h2>
            <p className="text-slate-500 text-sm mt-1">接入并集中管理企业的异构数据资源</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-bold shadow-lg shadow-indigo-100"><Plus size={18} /> 连接新数据源</button>
      </div>
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex-1 flex flex-col">
        <div className="p-6 border-b bg-slate-50/30">
            <div className="relative max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input className="w-full pl-12 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm" placeholder="快速检索..." />
            </div>
        </div>
        <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-black border-b bg-slate-50/50">
                        <th className="px-10 py-5">资源名称</th>
                        <th className="px-10 py-5">分类标签</th>
                        <th className="px-10 py-5">连接状态</th>
                        <th className="px-10 py-5 text-right">管理操作</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {DATA_SOURCES.map(ds => (
                        <tr key={ds.id} className="hover:bg-slate-50/80 transition-all group">
                            <td className="px-10 py-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-all"><Database size={18} /></div>
                                    <span className="font-bold text-slate-700">{ds.name}</span>
                                </div>
                            </td>
                            <td className="px-10 py-6"><span className="text-[11px] font-bold bg-slate-100 text-slate-500 px-2.5 py-1 rounded-md">{ds.tag}</span></td>
                            <td className="px-10 py-6">
                                <div className="flex items-center gap-2.5">
                                    <div className={`w-2 h-2 rounded-full ${ds.status === 'connected' ? 'bg-emerald-500 ring-4 ring-emerald-100' : 'bg-red-400 ring-4 ring-red-50 ring-offset-0'}`} />
                                    <span className="text-xs font-semibold text-slate-600">{ds.status === 'connected' ? '正常运行中' : '连接异常'}</span>
                                </div>
                            </td>
                            <td className="px-10 py-6 text-right">
                                <div className="flex gap-4 justify-end">
                                    <button className="text-xs font-bold text-indigo-600 hover:text-indigo-800">配置</button>
                                    <button className="text-xs font-bold text-slate-400 hover:text-red-500">移除</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
}