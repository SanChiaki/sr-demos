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
  MessageSquarePlus,
  Server,
  Globe,
  UploadCloud,
  Check,
  AlertCircle,
  Eye,
  Table,
  MousePointerClick,
  Layers,
  History,
  List,
  Sidebar,
  Tags,
  Pin
} from 'lucide-react';

// --- Mock Data ---
const INITIAL_TEMPLATES = [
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

// Initial Data Sources
const INITIAL_DATA_SOURCES = [
  { 
      id: '1', 
      type: 'datamodel', 
      name: '核心业务订单表 (MySQL)', 
      config: { dbType: 'mysql', host: '192.168.1.10', port: '3306', database: 'core_biz', table: 'orders_2024' },
      status: 'connected', 
      lastSync: '2分钟前',
      fields: ['营收', '净利润', '用户数', '订单量', '地区'] 
  },
  { 
      id: '2', 
      type: 'api', 
      name: '财务系统接口 (REST)', 
      config: { apiType: 'rest', baseUrl: 'https://api.finance.corp/v1' },
      status: 'connected', 
      lastSync: '1小时前',
      fields: ['成本', '税费', '毛利率', '现金流'] 
  },
  { 
      id: '3', 
      type: 'file', 
      name: 'Q3市场调研数据.csv', 
      config: { fileType: 'csv', fileName: 'market_research_q3.csv', size: '2.4MB' },
      status: 'disconnected', 
      lastSync: '3天前',
      fields: ['市场指数', '竞品股价', '行业增速'] 
  },
];

const INITIAL_TASKS = [
  { id: 'TASK-001', name: '2024Q4 财务分析', type: 'PPT', status: '完成', time: '14:20', isPinned: true },
  { id: 'TASK-002', name: '1月销售日报', type: 'Excel', status: '运行中', time: '09:15', isPinned: false },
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
  const [activeModule, setActiveModule] = useState('模板中心');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Global State for Templates & Tasks
  const [templates, setTemplates] = useState(INITIAL_TEMPLATES);
  const [editingTemplate, setEditingTemplate] = useState(null); 
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  // Task Management States
  const [taskMenuOpenId, setTaskMenuOpenId] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTaskName, setEditTaskName] = useState("");

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setTaskMenuOpenId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // --- Task Operations ---
  const toggleTaskPin = (id, e) => {
      e.stopPropagation();
      setTasks(tasks.map(t => t.id === id ? { ...t, isPinned: !t.isPinned } : t));
      setTaskMenuOpenId(null);
  };

  const deleteTask = (id, e) => {
      e.stopPropagation();
      setTasks(tasks.filter(t => t.id !== id));
      setTaskMenuOpenId(null);
  };

  const startRenameTask = (task, e) => {
      e.stopPropagation();
      setEditingTaskId(task.id);
      setEditTaskName(task.name);
      setTaskMenuOpenId(null);
  };

  const saveRenameTask = () => {
      if(editTaskName.trim()) {
          setTasks(tasks.map(t => t.id === editingTaskId ? { ...t, name: editTaskName.trim() } : t));
      }
      setEditingTaskId(null);
  };

  // Sort tasks: pinned first
  const sortedTasks = [...tasks].sort((a, b) => (b.isPinned === a.isPinned ? 0 : b.isPinned ? 1 : -1));

  // Handle entering template creation mode
  const handleCreateTemplate = (type) => {
      setEditingTemplate({ id: Date.now(), type, name: `未命名${type}模板`, tag: '应用型报告', components: [] });
      setSidebarOpen(false); 
  };

  const handleEditTemplate = (template) => {
      setEditingTemplate({ ...template, components: template.components || [] });
      setSidebarOpen(false);
  };

  const handleSaveTemplate = (templateData) => {
      if (templates.some(t => t.id === templateData.id)) {
          setTemplates(templates.map(t => t.id === templateData.id ? { ...t, ...templateData } : t));
      } else {
          const newTemplate = {
              ...templateData,
              thumbnail: templateData.type === 'Excel' ? '📈' : templateData.type === 'Word' ? '📄' : '📊',
              color: templateData.type === 'Excel' ? 'bg-green-500' : templateData.type === 'Word' ? 'bg-blue-500' : 'bg-orange-500'
          };
          setTemplates([newTemplate, ...templates]);
      }
  };

  const handleExitEditor = () => {
      setEditingTemplate(null);
      setSidebarOpen(true); 
      setActiveModule('模板中心');
  };

  const renderContent = () => {
    if (editingTemplate) {
        return (
            <TemplateEditor 
                template={editingTemplate} 
                onExit={handleExitEditor} 
                onSave={handleSaveTemplate}
            />
        );
    }

    switch (activeModule) {
      case '报告生成': 
        return <ReportGenerationModule templates={templates} />;
      case '模板中心': 
        return <TemplateCenterModule 
                    templates={templates} 
                    setTemplates={setTemplates}
                    onCreate={handleCreateTemplate} 
                    onEdit={handleEditTemplate}
                />;
      case '组件中心': return <ComponentCenterModule />;
      case '数据源中心': return <DataSourceModule />;
      default: return <ReportGenerationModule templates={templates} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden selection:bg-indigo-100 selection:text-indigo-900">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-0 border-r-0'} transition-all duration-300 bg-white border-r border-slate-200 flex flex-col shadow-sm z-20 overflow-hidden shrink-0`}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-100 min-w-[256px]">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center text-white font-bold shrink-0 shadow-md shadow-indigo-200">S</div>
          <span className="font-bold text-lg tracking-tight truncate">
            <span className="text-slate-700">Smart</span>
            <span className="text-indigo-600">Report</span>
          </span>
        </div>
        
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto min-w-[256px]">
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
          
            {/* Task History Section */}
            <div className="mt-8 pt-6 border-t border-slate-100 px-1">
               <div className="px-3 mb-4 flex items-center justify-between">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">任务记录</h4>
                  <Clock size={12} className="text-slate-300" />
               </div>
               <div className="space-y-1">
                  {sortedTasks.map(task => (
                    <div key={task.id} className="relative px-3 py-2.5 rounded-lg hover:bg-slate-50 cursor-pointer group transition-colors border border-transparent hover:border-slate-100 flex flex-col gap-1.5">
                        
                        {/* Task Header row: Name/Input + Actions */}
                        <div className="flex justify-between items-center w-full min-h-[20px]">
                            <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                {task.isPinned && <Pin size={12} className="text-indigo-500 fill-indigo-500 shrink-0" />}
                                {editingTaskId === task.id ? (
                                    <input
                                        autoFocus
                                        value={editTaskName}
                                        onChange={(e) => setEditTaskName(e.target.value)}
                                        onBlur={saveRenameTask}
                                        onKeyDown={(e) => e.key === 'Enter' && saveRenameTask()}
                                        onClick={(e) => e.stopPropagation()}
                                        className="text-xs font-semibold text-slate-700 w-full bg-white border border-indigo-300 rounded px-1.5 py-0.5 outline-none focus:ring-2 focus:ring-indigo-500/20"
                                    />
                                ) : (
                                    <span className="text-xs font-semibold text-slate-700 truncate" title={task.name}>{task.name}</span>
                                )}
                            </div>
                            
                            {/* Hover Actions & Time */}
                            {!editingTaskId && (
                                <div className="flex items-center shrink-0 pl-2">
                                    <span className="text-[10px] text-slate-400 font-mono group-hover:hidden">{task.time}</span>
                                    <button 
                                        onClick={(e) => { 
                                            e.stopPropagation(); 
                                            setTaskMenuOpenId(taskMenuOpenId === task.id ? null : task.id); 
                                        }}
                                        className="hidden group-hover:flex items-center justify-center p-0.5 text-slate-400 hover:text-indigo-600 rounded bg-white shadow-sm"
                                    >
                                        <MoreHorizontal size={14} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Context Menu Dropdown */}
                        {taskMenuOpenId === task.id && (
                             <div className="absolute right-2 top-8 w-28 bg-white border border-slate-100 shadow-xl rounded-xl z-[60] py-1 animate-in fade-in zoom-in-95">
                                 <button onClick={(e) => toggleTaskPin(task.id, e)} className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors">
                                     <Pin size={12} className={task.isPinned ? "fill-current" : ""} /> {task.isPinned ? '取消固定' : '固定任务'}
                                 </button>
                                 <button onClick={(e) => startRenameTask(task, e)} className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors">
                                     <Edit3 size={12} /> 重命名
                                 </button>
                                 <div className="w-full h-px bg-slate-100 my-0.5" />
                                 <button onClick={(e) => deleteTask(task.id, e)} className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 transition-colors">
                                     <Trash2 size={12} /> 删除任务
                                 </button>
                             </div>
                        )}

                        {/* Task Footer row: Status + Type */}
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
                  {tasks.length === 0 && (
                      <div className="text-center py-4 text-xs text-slate-400">暂无任务记录</div>
                  )}
               </div>
            </div>
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative bg-slate-50 min-w-0">
        {renderContent()}
      </main>
    </div>
  );
}

// ==========================================
// MODULE 1: Template Editor (Word/Excel/PPT)
// ==========================================
function TemplateEditor({ template, onExit, onSave }) {
    const [templateData, setTemplateData] = useState(template);
    const [components, setComponents] = useState(template.components || []);
    const [selectedCompId, setSelectedCompId] = useState(null);
    const [activeTab, setActiveTab] = useState('开始');
    const [showRightSidebar, setShowRightSidebar] = useState(true);
    
    // Excel Specific State
    const [excelSelection, setExcelSelection] = useState(null); // {x, y, width, height}
    const [showFloatingToolbar, setShowFloatingToolbar] = useState(false);

    const editorRef = useRef(null);

    const handleSave = () => {
        onSave({ ...templateData, components });
        // Optional: show a toast notification here
    };

    // Add a component (Scenario 2: Insert)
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
        
        // Excel: Context-aware insertion logic (Mocking Insert Row)
        if (template.type === 'Excel') {
             // If a selection exists, use it as anchor
             if(excelSelection) {
                 newComp.x = excelSelection.x;
                 newComp.y = excelSelection.y;
             } else {
                 newComp.y += 20; // Default offset
             }
        }

        setComponents([...components, newComp]);
        setSelectedCompId(newComp.id);
        setShowRightSidebar(true); // Ensure sidebar is open when adding
    };

    const updateComponent = (id, newData) => {
        setComponents(components.map(c => c.id === id ? { ...c, ...newData } : c));
    };

    const deleteComponent = (id) => {
        setComponents(components.filter(c => c.id !== id));
        if (selectedCompId === id) {
            setSelectedCompId(null);
        }
    };

    const duplicateComponent = (comp) => {
        const newComp = { ...comp, id: Date.now(), x: comp.x + 20, y: comp.y + 20 };
        setComponents([...components, newComp]);
        setSelectedCompId(newComp.id);
    };

    // Excel: Handle Grid Click (Simulate Range Selection)
    const handleGridClick = (e, row, col) => {
        if (template.type !== 'Excel') return;
        
        // Simple mock selection logic: Select a 2x2 area based on click
        const cellWidth = 80;
        const cellHeight = 30;
        const startX = 40 + col * cellWidth; // 40 is left margin
        const startY = 40 + row * cellHeight; // 40 is top margin
        
        setExcelSelection({
            x: startX,
            y: startY,
            width: cellWidth * 3, // Mock selection width
            height: cellHeight * 4, // Mock selection height
            row, col
        });
        setShowFloatingToolbar(true);
        setSelectedCompId(null); // Deselect existing components
    };

    // Convert Selection to Component (Scenario 1)
    const handleConvertSelectionToComponent = (type) => {
        if (!excelSelection) return;
        const newComp = {
            id: Date.now(),
            type: type,
            name: type === 'chart' ? '区域图表' : '区域数据表',
            x: excelSelection.x,
            y: excelSelection.y,
            width: excelSelection.width,
            height: excelSelection.height,
            content: { text: '已绑定选中区域', dataSourceId: null, fields: [], instanceType: '默认' }
        };
        setComponents([...components, newComp]);
        setSelectedCompId(newComp.id);
        setExcelSelection(null);
        setShowFloatingToolbar(false);
        setShowRightSidebar(true);
    };

    // --- Renderers ---
    
    // 1. Toolbar (Ribbon)
    const renderToolbar = () => {
        const headerColor = template.type === 'Word' ? 'bg-blue-600' :
                            template.type === 'Excel' ? 'bg-green-600' :
                            'bg-red-600';

        return (
            <div className="bg-white border-b border-slate-200 flex flex-col shrink-0">
                {/* Title Bar */}
                <div className={`h-12 flex items-center justify-between px-4 ${headerColor} text-white transition-colors duration-300`}>
                    <div className="flex items-center gap-4">
                        <button onClick={onExit} className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"><ArrowLeft size={20}/></button>
                        <div className="flex items-center gap-2">
                            {template.type === 'Word' ? <FileText size={18}/> : template.type === 'Excel' ? <FileSpreadsheet size={18}/> : <Presentation size={18}/>} 
                            {/* Editable Title */}
                            <input 
                                value={templateData.name}
                                onChange={(e) => setTemplateData({...templateData, name: e.target.value})}
                                className="bg-transparent border-none outline-none font-bold text-base w-64 hover:bg-white/10 px-2 py-1 rounded transition-colors focus:bg-white focus:text-slate-800"
                            />
                        </div>
                        <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-sm shadow-inner uppercase tracking-wider font-bold">编辑模式</span>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setShowRightSidebar(!showRightSidebar)}
                            className={`p-2 hover:bg-white/20 rounded-lg transition-colors ${showRightSidebar ? 'bg-white/20' : ''}`}
                            title="组件管理"
                        >
                            <Sidebar size={18}/>
                        </button>
                        <button onClick={handleSave} className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-slate-800 hover:bg-slate-100 rounded-lg text-sm font-bold shadow-sm transition-colors">
                            <Save size={16}/> 保存
                        </button>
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
                <div className="h-16 flex items-center px-4 gap-4 bg-slate-50/80">
                    {/* Common Tools */}
                    <div className="flex gap-1 pr-4 border-r border-slate-200">
                        <button className="p-2 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors"><Undo size={18}/></button>
                        <button className="p-2 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors"><Redo size={18}/></button>
                    </div>
                    
                    {activeTab === '开始' && (
                        <div className="flex gap-4">
                            <div className="flex gap-1 items-center bg-white border border-slate-200 rounded-lg p-0.5">
                                <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors"><Bold size={16}/></button>
                                <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors"><Italic size={16}/></button>
                                <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors"><Underline size={16}/></button>
                            </div>
                            <div className="flex gap-1 items-center bg-white border border-slate-200 rounded-lg p-0.5">
                                <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors"><AlignLeft size={16}/></button>
                                <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors"><AlignCenter size={16}/></button>
                                <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors"><AlignRight size={16}/></button>
                            </div>
                        </div>
                    )}

                    {/* Insert Component Trigger */}
                    <div className="ml-auto flex items-center gap-1 bg-white border border-indigo-100 rounded-xl p-1 shadow-sm">
                        <span className="text-[10px] text-indigo-400 font-bold uppercase mx-2 tracking-widest flex items-center gap-1">
                            <Sparkles size={12}/> 插入智能组件
                        </span>
                        {COMPONENTS_LIB.map(comp => (
                            <button 
                                key={comp.id}
                                onClick={() => addComponent(comp)}
                                className={`flex flex-col items-center justify-center p-1.5 rounded-lg text-slate-600 transition-all gap-0.5 w-12 hover:bg-indigo-50 hover:text-indigo-600`}
                            >
                                {comp.icon}
                                <span className="text-[9px] font-medium">{comp.name.replace('组件', '')}</span>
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
            <div className="flex-1 bg-slate-100 overflow-auto relative flex justify-center p-8" ref={editorRef} onClick={() => { setExcelSelection(null); setShowFloatingToolbar(false); setSelectedCompId(null); }}>
                {/* Canvas Background based on Type */}
                <div 
                    className={`relative bg-white shadow-lg transition-all ${
                        template.type === 'PPT' ? 'w-[960px] h-[540px] mt-10' : 
                        template.type === 'Excel' ? 'w-full h-full max-w-5xl' : 
                        'w-[800px] min-h-[1100px] px-12 py-12' // Word
                    }`}
                    onClick={(e) => e.stopPropagation()} // Prevent deselecting when clicking canvas body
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
                    {/* Excel Grid with Interaction */}
                    {template.type === 'Excel' && (
                        <div className="relative">
                            {/* Header Row */}
                            <div className="flex bg-slate-100 border-b border-slate-300">
                                <div className="w-10 bg-slate-200 border-r border-slate-300"></div>
                                {Array.from({length: 12}).map((_, i) => (
                                    <div key={i} className="flex-1 h-6 flex items-center justify-center text-xs text-slate-500 font-medium border-r border-slate-300">
                                        {String.fromCharCode(65 + i)}
                                    </div>
                                ))}
                            </div>
                            {/* Grid Body */}
                            {Array.from({length: 20}).map((_, rowIndex) => (
                                <div key={rowIndex} className="flex h-[30px] border-b border-slate-200">
                                    <div className="w-10 bg-slate-100 flex items-center justify-center text-xs text-slate-500 font-medium border-r border-slate-300 shrink-0">
                                        {rowIndex + 1}
                                    </div>
                                    <div className="flex-1 grid grid-cols-12">
                                        {Array.from({length: 12}).map((_, colIndex) => (
                                            <div 
                                                key={colIndex} 
                                                className="border-r border-slate-200 cursor-cell hover:bg-indigo-50/30"
                                                onClick={(e) => { e.stopPropagation(); handleGridClick(e, rowIndex, colIndex); }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}

                            {/* Selection Overlay */}
                            {excelSelection && (
                                <div 
                                    className="absolute bg-indigo-500/10 border-2 border-indigo-500 pointer-events-none z-20 transition-all duration-200"
                                    style={{
                                        left: excelSelection.x,
                                        top: excelSelection.y,
                                        width: excelSelection.width,
                                        height: excelSelection.height
                                    }}
                                />
                            )}

                            {/* Floating Toolbar for Excel Selection */}
                            {showFloatingToolbar && excelSelection && (
                                <div 
                                    className="absolute z-50 bg-white rounded-lg shadow-xl border border-slate-200 p-2 flex gap-2 animate-in fade-in slide-in-from-bottom-2"
                                    style={{
                                        left: excelSelection.x,
                                        top: excelSelection.y - 50 // Position above selection
                                    }}
                                >
                                    <span className="text-xs font-bold text-slate-500 self-center mr-2">选区操作:</span>
                                    <button 
                                        onClick={() => handleConvertSelectionToComponent('table')}
                                        className="flex items-center gap-1 px-2 py-1.5 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded text-xs transition-colors"
                                    >
                                        <TableIcon size={14} /> 设为表格
                                    </button>
                                    <button 
                                        onClick={() => handleConvertSelectionToComponent('chart')}
                                        className="flex items-center gap-1 px-2 py-1.5 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded text-xs transition-colors"
                                    >
                                        <BarChart size={14} /> 设为图表
                                    </button>
                                </div>
                            )}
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
                            onEdit={() => { setSelectedCompId(comp.id); setShowRightSidebar(true); }}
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

                {/* Right Sidebar (Component Manager / Edit Panel) */}
                <div 
                    className={`bg-white border-l border-slate-200 flex flex-col shadow-2xl z-20 shrink-0 transition-all duration-300 ease-in-out ${showRightSidebar ? 'w-80' : 'w-0 overflow-hidden border-l-0'}`}
                >
                    {selectedCompId && components.find(c => c.id === selectedCompId) ? (
                        <EditPanel 
                            comp={components.find(c => c.id === selectedCompId)} 
                            onClose={() => setShowRightSidebar(false)}
                            onBack={() => setSelectedCompId(null)}
                            onUpdate={(data) => updateComponent(selectedCompId, { content: { ...components.find(c => c.id === selectedCompId).content, ...data } })}
                        />
                    ) : (
                        <ComponentList 
                            components={components}
                            onSelect={setSelectedCompId}
                            onDelete={deleteComponent}
                            onDuplicate={duplicateComponent}
                            onClose={() => setShowRightSidebar(false)}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

// --- Component List Panel ---
const ComponentList = ({ components, onSelect, onDelete, onDuplicate, onClose }) => {
    return (
        <div className="flex flex-col h-full w-80">
            <div className="h-14 border-b flex items-center justify-between px-6 bg-slate-50/50">
                <span className="font-bold text-slate-800 flex items-center gap-2">
                    <List size={16}/> 组件管理
                </span>
                <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded transition-colors"><X size={18}/></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {components.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                        <Layers size={48} className="mx-auto mb-3 opacity-20"/>
                        <p className="text-sm font-medium text-slate-500 mb-1">模板中暂无组件</p>
                        <p className="text-xs">请从顶部工具栏插入智能组件</p>
                    </div>
                ) : (
                    components.map((comp) => {
                        const libDef = COMPONENTS_LIB.find(c => c.type === comp.type);
                        return (
                            <div 
                                key={comp.id}
                                onClick={() => onSelect(comp.id)}
                                className="p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-md cursor-pointer group flex items-center gap-3 transition-all"
                            >
                                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                                    {libDef?.icon || <Code size={16}/>}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="font-bold text-sm text-slate-700 truncate">{comp.name}</div>
                                    <div className="text-[10px] text-slate-400">ID: {comp.id.toString().slice(-4)}</div>
                                </div>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onDuplicate(comp); }} 
                                        className="p-1.5 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors"
                                        title="复制"
                                    >
                                        <Copy size={14}/>
                                    </button>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onDelete(comp.id); }} 
                                        className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                                        title="删除"
                                    >
                                        <Trash2 size={14}/>
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

// --- Draggable Component Wrapper ---
const DraggableComponent = ({ comp, isSelected, onSelect, onUpdate, onDelete, onDuplicate, onEdit, templateType }) => {
    const isExcel = templateType === 'Excel';

    return (
        <div 
            className={`absolute group cursor-move transition-all duration-300 ${isSelected ? 'z-50' : 'z-10'}`}
            style={{ 
                left: comp.x, 
                top: comp.y, 
                width: comp.width, 
                height: comp.height 
            }}
            onClick={(e) => { e.stopPropagation(); onSelect(); }}
            draggable
            onDragEnd={(e) => {
                if(e.clientX !== 0) {
                     onUpdate({ x: e.clientX - 300, y: e.clientY - 150 });
                }
            }}
        >
            {/* Component Body */}
            <div className={`w-full h-full bg-white border-2 rounded-lg flex flex-col items-center justify-center relative overflow-hidden shadow-sm animate-in zoom-in-95 ${isSelected ? 'border-indigo-500 ring-4 ring-indigo-500/20' : 'border-slate-300 hover:border-indigo-300'}`}>
                {isExcel && (
                    <div className="absolute -left-full -right-full top-1/2 h-px bg-indigo-400 border-t border-dashed border-indigo-200 pointer-events-none opacity-0 group-hover:opacity-100 flex items-center justify-center">
                        <span className="bg-indigo-100 text-indigo-600 text-[9px] px-1 rounded">插入行模式</span>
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

// --- DataSource Selection Modal ---
const DataSourceSelectorModal = ({ isOpen, onClose, onSelect }) => {
    const [filter, setFilter] = useState('all');
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-8 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-slate-800">选择数据源</h3>
                    <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                </div>
                
                {/* Quick Filters */}
                <div className="px-6 py-3 border-b border-slate-100 bg-slate-50 flex gap-2">
                    {['all', 'datamodel', 'api', 'file'].map(t => (
                        <button 
                            key={t}
                            onClick={() => setFilter(t)}
                            className={`px-3 py-1 text-xs rounded-full border ${filter === t ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200'}`}
                        >
                            {t === 'all' ? '全部' : t === 'datamodel' ? '数据模型' : t.toUpperCase()}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Recent */}
                    <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">最近使用</h4>
                        <div className="grid grid-cols-2 gap-3">
                            {INITIAL_DATA_SOURCES.slice(0, 2).map(ds => (
                                <div key={ds.id} onClick={() => onSelect(ds)} className="p-3 border border-slate-200 rounded-xl hover:border-indigo-500 hover:shadow-md cursor-pointer bg-white group flex items-center gap-3">
                                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                        <Database size={16}/>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-bold text-sm text-slate-700 truncate">{ds.name}</div>
                                        <div className="text-[10px] text-slate-400">上次同步: {ds.lastSync}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* All List */}
                    <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">所有数据源</h4>
                        <div className="space-y-2">
                            {INITIAL_DATA_SOURCES.filter(ds => filter === 'all' || ds.type === filter).map(ds => (
                                <div key={ds.id} onClick={() => onSelect(ds)} className="p-3 border border-slate-100 rounded-xl hover:bg-slate-50 cursor-pointer flex items-center gap-4 transition-colors">
                                    <div className={`p-2 rounded-lg ${ds.type === 'datamodel' ? 'bg-green-100 text-green-600' : ds.type === 'api' ? 'bg-indigo-100 text-indigo-600' : 'bg-orange-100 text-orange-600'}`}>
                                        {ds.type === 'datamodel' ? <Server size={16}/> : ds.type === 'api' ? <Globe size={16}/> : <FileText size={16}/>}
                                    </div>
                                    <div className="flex-1">
                                        <div className="font-medium text-sm text-slate-800">{ds.name}</div>
                                        <div className="text-xs text-slate-400">{ds.config.database || ds.config.baseUrl || ds.config.fileName}</div>
                                    </div>
                                    <div className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-1 rounded">{ds.type}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Edit Panel (Right Sidebar) ---
const EditPanel = ({ comp, onClose, onBack, onUpdate }) => {
    const [localText, setLocalText] = useState(comp.content.text || "");
    const [selectedFields, setSelectedFields] = useState(comp.content.fields || []);
    const [isSourceModalOpen, setIsSourceModalOpen] = useState(false);
    
    const libDef = COMPONENTS_LIB.find(c => c.type === comp.type);
    const sourceData = INITIAL_DATA_SOURCES.find(s => s.id === comp.content.dataSourceId);

    const handleSourceSelect = (ds) => {
        onUpdate({ dataSourceId: ds.id, fields: [] });
        setSelectedFields([]);
        setIsSourceModalOpen(false);
    };

    const addField = (field) => {
        const newFields = [...selectedFields, field];
        setSelectedFields(newFields);
        onUpdate({ fields: newFields });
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
        <div className="flex flex-col h-full w-80">
            <div className="h-14 border-b flex items-center justify-between px-6 bg-slate-50/50">
                <div className="flex items-center gap-2">
                    <button onClick={onBack} className="p-1 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors"><ArrowLeft size={16}/></button>
                    <span className="font-bold text-slate-800 flex items-center gap-2">
                        <Settings size={16}/> 属性配置
                    </span>
                </div>
                <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-lg transition-colors"><X size={18}/></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* 1. Component Type Info */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">组件类型</label>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-100 rounded-xl">
                        <div className="p-2 bg-white rounded-lg shadow-sm text-indigo-600">{libDef?.icon}</div>
                        <div>
                            <div className="font-bold text-sm text-slate-700">{comp.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono">ID: {comp.id}</div>
                        </div>
                    </div>
                </div>

                {/* 2. Instance Selector */}
                {libDef?.instances && (
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">组件表现形式</label>
                        <select 
                            className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
                            value={comp.content.instanceType}
                            onChange={(e) => onUpdate({ instanceType: e.target.value })}
                        >
                            {libDef.instances.map(ins => <option key={ins} value={ins}>{ins}</option>)}
                        </select>
                    </div>
                )}

                {/* 3. Data Source (New Selector) */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">绑定数据源</label>
                    <div 
                        onClick={() => setIsSourceModalOpen(true)}
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm cursor-pointer hover:border-indigo-400 hover:shadow-sm transition-all flex items-center justify-between group"
                    >
                        {sourceData ? (
                            <div className="flex items-center gap-2 overflow-hidden">
                                <Database size={14} className="text-indigo-600 shrink-0"/>
                                <span className="truncate text-slate-700 font-medium group-hover:text-indigo-600">{sourceData.name}</span>
                            </div>
                        ) : (
                            <span className="text-slate-400 group-hover:text-indigo-500">点击选择数据源...</span>
                        )}
                        <ChevronRight size={14} className="text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-transform"/>
                    </div>
                </div>

                {/* 4. Fields (If source selected) */}
                {sourceData && (
                    <div className="space-y-2 animate-in slide-in-from-top-2">
                         <label className="text-xs font-bold text-slate-500 uppercase flex justify-between">
                            可用字段 <span className="text-[10px] font-normal normal-case text-indigo-500 bg-indigo-50 px-1.5 rounded">点击插入</span>
                         </label>
                         <div className="flex flex-wrap gap-2 p-3 bg-slate-50 border border-slate-100 rounded-xl">
                             {sourceData.fields && sourceData.fields.map(field => (
                                 <button 
                                    key={field}
                                    onClick={() => addField(field)}
                                    className="px-2.5 py-1 bg-white hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 border border-slate-200 rounded-lg text-xs shadow-sm transition-all"
                                 >
                                    + {field}
                                 </button>
                             ))}
                         </div>
                    </div>
                )}

                {/* 5. Prompt / Content Editor with Tags */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">AI 提示词与内容</label>
                    <div className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm focus-within:ring-2 focus-within:ring-indigo-500 transition-shadow">
                        <div className="flex flex-wrap gap-1.5 mb-2">
                            {selectedFields.map((f, i) => (
                                <span key={i} className="flex items-center gap-1 bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded text-xs border border-indigo-100 font-medium shadow-sm">
                                    {f}
                                    <button onClick={() => removeField(i)} className="hover:text-indigo-900 bg-indigo-100/50 rounded-full p-0.5"><X size={10}/></button>
                                </span>
                            ))}
                        </div>
                        <textarea 
                            className="w-full h-32 outline-none resize-none text-slate-600 placeholder-slate-300 text-sm leading-relaxed"
                            placeholder="输入描述，例如：根据上述 [营收] 数据生成一份柱状图对比..."
                            value={localText}
                            onChange={(e) => {
                                setLocalText(e.target.value);
                                onUpdate({ text: e.target.value });
                            }}
                        />
                    </div>
                </div>
            </div>

            <DataSourceSelectorModal 
                isOpen={isSourceModalOpen} 
                onClose={() => setIsSourceModalOpen(false)} 
                onSelect={handleSourceSelect} 
            />
        </div>
    );
};

// ==========================================
// MODULE 3: Template Center 
// ==========================================
function TemplateCenterModule({ templates, setTemplates, onCreate, onEdit }) {
  const [showTypeMenu, setShowTypeMenu] = useState(false);
  const [selectedTag, setSelectedTag] = useState('全部'); 
  const [creationMode, setCreationMode] = useState(null); 
  const [searchQuery, setSearchQuery] = useState('');

  // States for Modals/Actions
  const [actionMenuOpenId, setActionMenuOpenId] = useState(null);
  const [tagModalTemplate, setTagModalTemplate] = useState(null);
  const [deleteModalTemplate, setDeleteModalTemplate] = useState(null);

  // Click outside listener to close menus
  useEffect(() => {
    const handleClickOutside = () => setActionMenuOpenId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Handlers for Template Actions
  const handleClone = (template) => {
      const newTemplate = {
          ...template,
          id: Date.now(),
          name: `${template.name} - 副本`
      };
      setTemplates([newTemplate, ...templates]);
  };

  const handleUpdateTag = (newTag) => {
      setTemplates(templates.map(t => t.id === tagModalTemplate.id ? { ...t, tag: newTag } : t));
      setTagModalTemplate(null);
  };

  const handleDeleteConfirm = () => {
      setTemplates(templates.filter(t => t.id !== deleteModalTemplate.id));
      setDeleteModalTemplate(null);
  };

  // Filter templates
  const filteredTemplates = templates.filter(t => {
      const tagMatch = selectedTag === '全部' ? true : t.tag === selectedTag;
      const searchMatch = t.name.toLowerCase().includes(searchQuery.toLowerCase());
      return tagMatch && searchMatch;
  });

  const handleTypeSelect = (type) => {
      if (type === 'Excel') {
          setCreationMode('selecting');
      } else {
          onCreate(type);
          setShowTypeMenu(false);
      }
  };

  return (
    <div className="p-10 overflow-y-auto h-full bg-slate-50 relative">
      <div className="flex justify-between items-end mb-10">
        <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">模板中心</h2>
            <p className="text-slate-500 text-sm mt-1">建立统一的品牌视觉与报告标准</p>
        </div>
        <div className="relative">
            <button onClick={() => setShowTypeMenu(!showTypeMenu)} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-bold shadow-lg shadow-indigo-100 transition-all"><Plus size={18} /> 新建模板</button>
            {showTypeMenu && (
                <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 p-2 z-10 animate-in fade-in zoom-in-95 origin-top-right">
                    {!creationMode ? (
                        <>
                            {[
                                { type: 'Word', icon: <FileText size={16} className="text-blue-600"/>, label: 'Word 文档' },
                                { type: 'Excel', icon: <FileSpreadsheet size={16} className="text-green-600"/>, label: 'Excel 表格' },
                                { type: 'PPT', icon: <Presentation size={16} className="text-orange-600"/>, label: 'PPT 演示文稿' },
                            ].map(item => (
                                <button key={item.type} onClick={() => handleTypeSelect(item.type)} className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 rounded-lg text-sm text-slate-700 font-medium transition-colors text-left">{item.icon}{item.label}</button>
                            ))}
                        </>
                    ) : (
                        <div className="p-1">
                            <div className="text-xs font-bold text-slate-400 mb-2 px-2 uppercase">创建 Excel 模板</div>
                            <button onClick={() => { onCreate('Excel'); setCreationMode(null); setShowTypeMenu(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 rounded-lg text-sm text-slate-700 font-medium transition-colors text-left">
                                <Plus size={14}/> 创建空白模板
                            </button>
                            <button onClick={() => { onCreate('Excel'); setCreationMode(null); setShowTypeMenu(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 rounded-lg text-sm text-slate-700 font-medium transition-colors text-left">
                                <UploadCloud size={14}/> 导入已有文件
                            </button>
                            <button onClick={() => setCreationMode(null)} className="mt-2 text-xs text-slate-400 hover:text-slate-600 w-full text-center py-1">返回</button>
                        </div>
                    )}
                </div>
            )}
        </div>
      </div>
      
      <div className="mb-10 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
          <input 
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all text-sm shadow-sm" 
            placeholder="搜索模版名称..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        
        {/* Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {BUSINESS_TAGS.map(tag => (
                <button
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-all whitespace-nowrap ${
                        selectedTag === tag 
                        ? 'bg-slate-800 text-white border-slate-800 shadow-md transform scale-105' 
                        : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50'
                    }`}
                >
                    {tag}
                </button>
            ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredTemplates.map(t => (
          <div key={t.id} className="bg-white border border-slate-100 rounded-[32px] overflow-hidden hover:shadow-2xl transition-all group relative flex flex-col">
            <div className={`h-44 flex items-center justify-center text-5xl transition-transform duration-700 ${t.color || 'bg-indigo-500'} bg-opacity-10 group-hover:bg-opacity-20`}>
                <div className="group-hover:scale-110 transition-transform duration-500">{t.thumbnail}</div>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                 <h3 className="font-bold text-slate-800 truncate flex-1 pr-2 group-hover:text-indigo-600 transition-colors" title={t.name}>{t.name}</h3>
                 <span className={`text-[10px] px-2.5 py-1 rounded-lg uppercase font-black shrink-0 ${t.type === 'PPT' ? 'bg-orange-100 text-orange-600' : t.type === 'Excel' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>{t.type}</span>
              </div>
              <div className="flex gap-2 mt-auto">
                <span className="text-[10px] bg-slate-50 text-slate-500 border border-slate-100 px-2 py-1 rounded-md font-medium flex items-center gap-1">
                    <Tags size={10}/> {t.tag}
                </span>
              </div>
            </div>

            {/* Context Menu Trigger */}
            <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                    onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(actionMenuOpenId === t.id ? null : t.id); }}
                    className="p-1.5 bg-white/90 backdrop-blur shadow-sm rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-white"
                >
                    <MoreHorizontal size={18} />
                </button>

                {/* Dropdown Menu */}
                {actionMenuOpenId === t.id && (
                    <div className="absolute top-full right-0 mt-2 w-40 bg-white rounded-xl shadow-xl border border-slate-100 p-1.5 z-20 animate-in fade-in zoom-in-95 origin-top-right">
                        <button onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(null); onEdit(t); }} className="w-full flex items-center gap-2 px-3 py-2 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-sm text-slate-700 font-medium transition-colors text-left">
                            <Edit3 size={14}/> 编辑模板
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(null); setTagModalTemplate(t); }} className="w-full flex items-center gap-2 px-3 py-2 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-sm text-slate-700 font-medium transition-colors text-left">
                            <Tags size={14}/> 配置标签
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(null); handleClone(t); }} className="w-full flex items-center gap-2 px-3 py-2 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-sm text-slate-700 font-medium transition-colors text-left">
                            <Copy size={14}/> 克隆模板
                        </button>
                        <div className="w-full h-px bg-slate-100 my-1"/>
                        <button onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(null); setDeleteModalTemplate(t); }} className="w-full flex items-center gap-2 px-3 py-2 hover:bg-red-50 hover:text-red-600 rounded-lg text-sm text-slate-700 font-medium transition-colors text-left">
                            <Trash2 size={14}/> 删除模板
                        </button>
                    </div>
                )}
            </div>
            
            {/* Click whole card to edit */}
            <div className="absolute inset-0 z-0 cursor-pointer" onClick={() => onEdit(t)} />
          </div>
        ))}
        {filteredTemplates.length === 0 && (
            <div className="col-span-full py-20 text-center text-slate-400 bg-white shadow-sm rounded-3xl border border-dashed border-slate-200">
                <Search size={48} className="mx-auto mb-4 opacity-20" />
                <p className="font-medium text-slate-500 mb-1">未找到相关模板</p>
                <p className="text-xs">您可以尝试调整搜索词或标签筛选</p>
            </div>
        )}
      </div>

      {/* Tag Configuration Modal */}
      {tagModalTemplate && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-8 animate-in fade-in duration-200">
              <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                      <h3 className="font-bold text-slate-800 flex items-center gap-2"><Tags size={18} className="text-indigo-500"/> 配置模板标签</h3>
                      <button onClick={() => setTagModalTemplate(null)}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                  </div>
                  <div className="p-6">
                      <p className="text-sm text-slate-500 mb-4">为模板 <strong>"{tagModalTemplate.name}"</strong> 选择一个合适的业务标签：</p>
                      <div className="flex flex-wrap gap-2">
                          {BUSINESS_TAGS.filter(tag => tag !== '全部').map(tag => (
                              <button
                                  key={tag}
                                  onClick={() => handleUpdateTag(tag)}
                                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                                      tagModalTemplate.tag === tag 
                                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-2 ring-indigo-500/20' 
                                      : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/50'
                                  }`}
                              >
                                  {tag}
                              </button>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Delete Confirmation Modal (Danger) */}
      {deleteModalTemplate && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-8 animate-in fade-in duration-200">
              <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="p-8 text-center flex flex-col items-center">
                      <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6 shadow-sm shadow-red-100">
                          <AlertCircle size={32} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800 mb-2">删除模板确认</h3>
                      <p className="text-sm text-slate-500 leading-relaxed">
                          您确定要删除模板 <strong className="text-slate-700">"{deleteModalTemplate.name}"</strong> 吗？此操作无法撤销。
                      </p>
                  </div>
                  <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex gap-3 justify-end">
                      <button 
                          onClick={() => setDeleteModalTemplate(null)} 
                          className="px-5 py-2.5 rounded-xl font-medium text-slate-600 hover:bg-slate-200 transition-colors"
                      >
                          取消
                      </button>
                      <button 
                          onClick={handleDeleteConfirm} 
                          className="px-5 py-2.5 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 shadow-md shadow-red-200 transition-all flex items-center gap-2"
                      >
                          <Trash2 size={16}/> 确认删除
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}

// ==========================================
// MODULE 2: Report Generation (Chat Interface)
// ==========================================
function ReportGenerationModule({ templates }) {
  const [viewState, setViewState] = useState('initial'); // 'initial' | 'chat'
  const [fileType, setFileType] = useState(null); 
  const [selectedTag, setSelectedTag] = useState('全部'); 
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

  const filteredTemplates = (templates || []).filter(t => {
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
                <div className="flex justify-center mb-6 gap-4">
                    {['Excel', 'PPT', 'Word'].map(type => (
                        <button key={type} onClick={() => toggleFileType(type)} className={`flex items-center gap-2 px-6 py-3 rounded-2xl border transition-all duration-200 group relative overflow-hidden ${fileType === type ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600 hover:shadow-sm'}`}>
                            {type === 'PPT' ? <Presentation size={18} /> : type === 'Excel' ? <FileSpreadsheet size={18}/> : <FileText size={18}/>}<span className="font-bold">{type}</span>
                        </button>
                    ))}
                </div>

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
  const [datasources, setDatasources] = useState(INITIAL_DATA_SOURCES);
  const [filterType, setFilterType] = useState('all');
  
  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [selectedDsForPreview, setSelectedDsForPreview] = useState(null);

  // Wizard States
  const [wizardStep, setWizardStep] = useState(1);
  const [addType, setAddType] = useState(null); // 'datamodel' | 'api' | 'file'
  const [formData, setFormData] = useState({});
  const [testStatus, setTestStatus] = useState('idle'); // 'idle' | 'testing' | 'success' | 'error'

  // --- Filtering ---
  const filteredDatasources = datasources.filter(ds => filterType === 'all' || ds.type === filterType);

  // --- Actions ---
  const handleAddStart = () => {
      setWizardStep(1);
      setAddType(null);
      setFormData({});
      setTestStatus('idle');
      setIsAddModalOpen(true);
  };

  const handleTestConnection = () => {
      setTestStatus('testing');
      setTimeout(() => {
          setTestStatus('success');
      }, 1500);
  };

  const handleSaveDatasource = () => {
      const newDs = {
          id: Date.now().toString(),
          type: addType,
          name: formData.name || `新建${addType === 'datamodel' ? '数据模型' : addType === 'api' ? 'API' : '文件'}数据源`,
          config: { ...formData, lastSync: '刚刚' },
          status: 'connected',
          lastSync: '刚刚'
      };
      setDatasources([newDs, ...datasources]);
      setIsAddModalOpen(false);
  };

  const handlePreview = (ds) => {
      setSelectedDsForPreview(ds);
      let mockData = {};
      if (ds.type === 'datamodel') {
          mockData = {
              columns: ['ID', 'Name', 'Role', 'Status', 'Created At'],
              rows: [
                  [101, 'Alice Smith', 'Admin', 'Active', '2024-01-10'],
                  [102, 'Bob Jones', 'Editor', 'Inactive', '2024-01-12'],
                  [103, 'Charlie Day', 'Viewer', 'Active', '2024-01-15'],
                  [104, 'Dana Lee', 'Viewer', 'Active', '2024-01-18'],
                  [105, 'Evan Wright', 'Editor', 'Pending', '2024-01-20'],
              ]
          };
      } else if (ds.type === 'api') {
          mockData = {
              json: JSON.stringify({
                  status: "success",
                  data: [
                      { id: 1, value: 2300, metric: "DAU" },
                      { id: 2, value: 450, metric: "New Users" }
                  ],
                  meta: { timestamp: Date.now() }
              }, null, 2)
          };
      } else {
          mockData = {
              info: "File Preview",
              content: "Row 1: Header, Data, Value\nRow 2: A, 100, True\nRow 3: B, 200, False"
          };
      }
      setPreviewData(mockData);
      setIsPreviewModalOpen(true);
  };

  const getTypeIcon = (type) => {
      switch(type) {
          case 'datamodel': return <Database size={24} className="text-green-600"/>;
          case 'api': return <Globe size={24} className="text-indigo-600"/>;
          case 'file': return <FileText size={24} className="text-orange-600"/>;
          default: return <Database size={24}/>;
      }
  };

  const getTypeBg = (type) => {
      switch(type) {
          case 'datamodel': return 'bg-green-50';
          case 'api': return 'bg-indigo-50';
          case 'file': return 'bg-orange-50';
          default: return 'bg-slate-50';
      }
  };

  // --- Render Sub-components ---
  const renderStep1 = () => (
      <div className="p-8 grid grid-cols-3 gap-6">
          {[
              { type: 'datamodel', label: '数据模型', icon: <Database size={32}/>, desc: '连接数据库并指定数据表 (MySQL, PG...)', color: 'green' },
              { type: 'api', label: 'API', icon: <Globe size={32}/>, desc: '接入 REST, GraphQL 接口', color: 'indigo' },
              { type: 'file', label: '离线文件', icon: <FileText size={32}/>, desc: '上传 CSV, Excel, JSON', color: 'orange' },
          ].map(item => (
              <div 
                key={item.type}
                onClick={() => setAddType(item.type)}
                className={`border-2 rounded-2xl p-6 cursor-pointer transition-all hover:shadow-lg flex flex-col items-center text-center gap-3 ${
                    addType === item.type 
                    ? `border-${item.color}-500 bg-${item.color}-50/30` 
                    : 'border-slate-100 hover:border-slate-300'
                }`}
              >
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center bg-${item.color}-50 text-${item.color}-500 mb-2`}>
                      {item.icon}
                  </div>
                  <h3 className="font-bold text-slate-700">{item.label}</h3>
                  <p className="text-xs text-slate-400">{item.desc}</p>
              </div>
          ))}
      </div>
  );

  const renderStep2 = () => (
      <div className="p-8 space-y-6">
          <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">数据源名称</label>
              <input 
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="例如：核心订单表"
                value={formData.name || ''}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
          </div>

          {addType === 'datamodel' && (
              <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">数据库类型</label>
                          <select className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none bg-white">
                              <option>MySQL</option>
                              <option>PostgreSQL</option>
                              <option>SQL Server</option>
                          </select>
                      </div>
                      <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">主机地址 (Host)</label>
                          <input className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none" placeholder="localhost"/>
                      </div>
                      <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">端口 (Port)</label>
                          <input className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none" placeholder="3306"/>
                      </div>
                      <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700">数据库名</label>
                          <input className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none" placeholder="my_db"/>
                      </div>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                      <label className="text-sm font-bold text-indigo-700 flex items-center gap-2">
                          <Table size={16}/> 数据表 (Table)
                      </label>
                      <input 
                        className="w-full border border-indigo-200 bg-indigo-50/30 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" 
                        placeholder="请输入或选择具体的数据表名称，例如: orders_2024"
                        value={formData.table || ''}
                        onChange={e => setFormData({...formData, table: e.target.value})}
                      />
                      <p className="text-xs text-slate-400">数据模型必须绑定到一个具体的物理表或视图。</p>
                  </div>
              </div>
          )}

          {addType === 'api' && (
              <div className="space-y-6">
                  <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">API Endpoint URL</label>
                      <input className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none" placeholder="https://api.example.com/v1/data"/>
                  </div>
                  <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">认证方式</label>
                      <select className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none bg-white">
                          <option>None</option>
                          <option>Bearer Token</option>
                          <option>API Key</option>
                          <option>Basic Auth</option>
                      </select>
                  </div>
              </div>
          )}

          {addType === 'file' && (
              <div className="border-2 border-dashed border-slate-300 rounded-2xl p-10 flex flex-col items-center justify-center text-slate-400 hover:border-blue-400 hover:bg-blue-50/10 cursor-pointer transition-all">
                  <UploadCloud size={48} className="mb-4 text-slate-300"/>
                  <p className="font-medium text-slate-600">点击上传或拖拽文件到此处</p>
                  <p className="text-xs mt-2">支持 CSV, Excel (XLSX), JSON</p>
              </div>
          )}
      </div>
  );

  const renderStep3 = () => (
      <div className="p-12 flex flex-col items-center justify-center text-center">
          {testStatus === 'idle' && (
              <div className="space-y-4">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Server size={32} className="text-slate-400"/>
                  </div>
                  <h3 className="text-xl font-bold text-slate-700">配置就绪</h3>
                  <p className="text-slate-500 max-w-sm mx-auto">配置信息已填写完成，请点击下方按钮测试连接，确保数据源可用。</p>
                  <button onClick={handleTestConnection} className="mt-4 px-8 py-3 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 text-slate-600 rounded-xl font-bold transition-all shadow-sm">
                      开始测试连接
                  </button>
              </div>
          )}
          
          {testStatus === 'testing' && (
              <div className="space-y-6">
                  <Loader2 size={48} className="animate-spin text-blue-500 mx-auto"/>
                  <p className="text-slate-500 font-medium">正在建立连接...</p>
              </div>
          )}

          {testStatus === 'success' && (
              <div className="space-y-6 animate-in zoom-in duration-300">
                  <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-green-200 shadow-xl">
                      <Check size={40}/>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">连接成功!</h3>
                    <p className="text-green-600 mt-2">数据源验证通过，可以保存。</p>
                  </div>
              </div>
          )}
      </div>
  );

  return (
    <div className="p-8 h-full flex flex-col bg-slate-50/50">
       <div className="mb-8">
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">数据源中心</h2>
                    <p className="text-slate-500 text-sm mt-1">集中管理企业数据资产</p>
                </div>
                <button onClick={handleAddStart} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold shadow-lg shadow-blue-100 transition-all">
                    <Plus size={18} /> 添加数据源
                </button>
            </div>
            
            <div className="grid grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div><p className="text-xs text-slate-400 font-bold uppercase">已接入总数</p><p className="text-2xl font-black text-slate-800 mt-1">{datasources.length}</p></div>
                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500"><Database size={20}/></div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div><p className="text-xs text-slate-400 font-bold uppercase">数据模型</p><p className="text-2xl font-black text-green-600 mt-1">{datasources.filter(d=>d.type==='datamodel').length}</p></div>
                    <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600"><Server size={20}/></div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div><p className="text-xs text-slate-400 font-bold uppercase">API 接口</p><p className="text-2xl font-black text-indigo-600 mt-1">{datasources.filter(d=>d.type==='api').length}</p></div>
                    <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600"><Globe size={20}/></div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div><p className="text-xs text-slate-400 font-bold uppercase">离线文件</p><p className="text-2xl font-black text-orange-600 mt-1">{datasources.filter(d=>d.type==='file').length}</p></div>
                    <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600"><FileText size={20}/></div>
                </div>
            </div>

            <div className="flex gap-2">
                {[
                    { id: 'all', label: '全部' },
                    { id: 'datamodel', label: '数据模型' },
                    { id: 'api', label: 'API' },
                    { id: 'file', label: '离线文件' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setFilterType(tab.id)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                            filterType === tab.id 
                            ? 'bg-slate-800 text-white shadow-md' 
                            : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
       </div>

      <div className="flex-1 overflow-y-auto pr-2">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-10">
            {filteredDatasources.map(ds => (
                <div key={ds.id} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-xl hover:border-blue-200 transition-all group cursor-pointer relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <div className={`w-14 h-14 ${getTypeBg(ds.type)} rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110`}>
                            {getTypeIcon(ds.type)}
                        </div>
                        <div className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${ds.status === 'connected' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                            {ds.status === 'connected' ? '已连接' : '断开'}
                        </div>
                    </div>
                    
                    <h3 className="font-bold text-lg text-slate-800 mb-1 truncate">{ds.name}</h3>
                    <p className="text-xs text-slate-400 font-mono mb-4 truncate bg-slate-50 p-1.5 rounded border border-slate-100">
                        {ds.type === 'datamodel' ? `${ds.config.host}:${ds.config.port} • ${ds.config.database} / ${ds.config.table || '未指定表'}` : ds.type === 'api' ? ds.config.baseUrl : ds.config.fileName}
                    </p>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs text-slate-400 flex items-center gap-1"><RefreshCw size={12}/> {ds.lastSync}</span>
                        <div className="flex gap-2">
                            <button onClick={() => handlePreview(ds)} className="p-2 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors" title="数据预览">
                                <Eye size={16}/>
                            </button>
                            <button className="p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors" title="配置">
                                <Settings size={16}/>
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {isAddModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-8 animate-in fade-in duration-200">
              <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-300">
                  <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                      <div>
                          <h2 className="text-xl font-bold text-slate-800">添加数据源</h2>
                          <p className="text-sm text-slate-400">步骤 {wizardStep}/3</p>
                      </div>
                      <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20}/></button>
                  </div>
                  <div className="h-1 bg-slate-100 w-full">
                      <div className="h-full bg-blue-600 transition-all duration-500 ease-out" style={{ width: `${(wizardStep / 3) * 100}%` }} />
                  </div>
                  <div className="flex-1 overflow-y-auto">
                      {wizardStep === 1 && renderStep1()}
                      {wizardStep === 2 && renderStep2()}
                      {wizardStep === 3 && renderStep3()}
                  </div>
                  <div className="px-8 py-5 border-t border-slate-100 bg-slate-50/50 rounded-b-3xl flex justify-between items-center">
                      {wizardStep > 1 ? (
                          <button onClick={() => setWizardStep(wizardStep - 1)} className="px-6 py-2.5 text-slate-600 font-bold hover:bg-white hover:shadow-sm rounded-xl transition-all">上一步</button>
                      ) : <div/>}
                      <div className="flex gap-3">
                          {wizardStep < 3 ? (
                              <button onClick={() => { if (wizardStep === 1 && !addType) return; setWizardStep(wizardStep + 1); }} disabled={wizardStep === 1 && !addType} className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-200 transition-all disabled:opacity-50 disabled:shadow-none">下一步</button>
                          ) : (
                              <button onClick={handleSaveDatasource} disabled={testStatus !== 'success'} className="px-8 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-lg shadow-green-200 transition-all disabled:opacity-50 disabled:shadow-none flex items-center gap-2"><Check size={18}/> 完成并保存</button>
                          )}
                      </div>
                  </div>
              </div>
          </div>
      )}

      {isPreviewModalOpen && previewData && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-8 animate-in fade-in duration-200">
              <div className="bg-white rounded-3xl w-full max-w-5xl h-[80vh] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
                  <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                      <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 ${getTypeBg(selectedDsForPreview?.type)} rounded-xl flex items-center justify-center`}>
                              {getTypeIcon(selectedDsForPreview?.type)}
                          </div>
                          <div>
                              <h2 className="text-lg font-bold text-slate-800">{selectedDsForPreview?.name}</h2>
                              <p className="text-xs text-slate-400 font-mono">预览模式 • 只读</p>
                          </div>
                      </div>
                      <button onClick={() => setIsPreviewModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors"><X size={20}/></button>
                  </div>
                  <div className="flex-1 overflow-auto p-8 bg-slate-50">
                      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                          {selectedDsForPreview?.type === 'datamodel' ? (
                              <table className="w-full text-sm text-left">
                                  <thead className="bg-slate-50 border-b border-slate-100 text-slate-500">
                                      <tr>{previewData.columns.map(col => <th key={col} className="px-6 py-4 font-bold">{col}</th>)}</tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                      {previewData.rows.map((row, i) => (
                                          <tr key={i} className="hover:bg-slate-50 transition-colors">
                                              {row.map((cell, ci) => <td key={ci} className="px-6 py-4 text-slate-600">{cell}</td>)}
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                          ) : (
                              <div className="p-6 font-mono text-xs text-slate-600 whitespace-pre-wrap">{previewData.json || previewData.content}</div>
                          )}
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}