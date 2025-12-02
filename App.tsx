import React, { useState, useRef, useEffect } from 'react';
import { analyzeTargetCompany } from './services/gemini';
import { SearchParams, AnalysisResult, AnalysisSection, ParsedReport, User, HistoryItem, SavedSearch } from './types';
import SectionCard from './components/SectionCard';
import Tooltip from './components/Tooltip';
import { 
  BuildingIcon, 
  FactoryIcon, 
  TargetIcon, 
  SearchIcon, 
  TrendingUpIcon, 
  UsersIcon, 
  ShieldCheckIcon,
  LinkIcon,
  SparklesIcon,
  ThumbsUpIcon,
  ThumbsDownIcon,
  HistoryIcon,
  UserIcon,
  LockIcon,
  ChevronDownIcon,
  DownloadIcon,
  BookmarkIcon,
  TrashIcon,
  PlusIcon
} from './components/Icons';

// Mock Users for demonstration
const MOCK_USERS: User[] = [
  { id: 'user_1', name: 'Alex (Sales Rep)', role: 'SALES_REP' },
  { id: 'user_admin', name: 'Sarah (Director)', role: 'ADMIN' },
];

const App: React.FC = () => {
  // User State
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // App State
  const [params, setParams] = useState<SearchParams>({
    companyName: '',
    industry: '',
    myErpProduct: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  
  // Persistence State
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [sidebarTab, setSidebarTab] = useState<'history' | 'saved'>('history');

  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  
  const resultRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  // Load history & saved searches from local storage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('erp_intel_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }

    const savedPresets = localStorage.getItem('erp_intel_saved_searches');
    if (savedPresets) {
      try {
        setSavedSearches(JSON.parse(savedPresets));
      } catch (e) {
        console.error("Failed to parse saved searches", e);
      }
    }
  }, []);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const saveToHistory = (newParams: SearchParams, newResult: AnalysisResult) => {
    const newItem: HistoryItem = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      userId: currentUser.id,
      userName: currentUser.name,
      params: { ...newParams },
      result: newResult
    };
    
    const updatedHistory = [newItem, ...history];
    setHistory(updatedHistory);
    localStorage.setItem('erp_intel_history', JSON.stringify(updatedHistory));
  };

  const handleSaveSearch = () => {
    if (!params.companyName) {
      setError("Please enter a Company Name to save this search.");
      return;
    }

    const newSavedSearch: SavedSearch = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      name: params.companyName,
      params: { ...params }
    };

    const updatedSavedSearches = [newSavedSearch, ...savedSearches];
    setSavedSearches(updatedSavedSearches);
    localStorage.setItem('erp_intel_saved_searches', JSON.stringify(updatedSavedSearches));
    setSidebarTab('saved'); // Switch to saved tab to show the new item
    setError(null); // Clear any errors
  };

  const handleDeleteSavedSearch = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedSavedSearches = savedSearches.filter(s => s.id !== id);
    setSavedSearches(updatedSavedSearches);
    localStorage.setItem('erp_intel_saved_searches', JSON.stringify(updatedSavedSearches));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!params.companyName || !params.myErpProduct) {
        setError("Company Name and Your ERP Product are required.");
        return;
    }
    
    setIsLoading(true);
    setError(null);
    setResult(null);
    setFeedback(null); 

    try {
      const data = await analyzeTargetCompany(params);
      setResult(data);
      saveToHistory(params, data);

      // Scroll to results
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = (type: 'up' | 'down') => {
    setFeedback(type);
    console.log(`[Feedback Log] User rated '${type}' for company '${params.companyName}'`);
  };

  const loadFromHistory = (item: HistoryItem) => {
    setParams(item.params);
    setResult(item.result);
    setFeedback(null);
    setError(null);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  const loadSavedSearch = (item: SavedSearch) => {
    setParams(item.params);
    setResult(null); // Clear previous result as this is just loading params
    setError(null);
    setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  const parseReport = (text: string): ParsedReport => {
    const sections: ParsedReport = {
      [AnalysisSection.CURRENT_ERP]: '',
      [AnalysisSection.IT_NEWS]: '',
      [AnalysisSection.VENDORS]: '',
      [AnalysisSection.INDUSTRY_LEADERS]: '',
      [AnalysisSection.SALES_PITCH]: '',
    };

    const parts = text.split(/##\s+/);
    
    parts.forEach(part => {
      const lines = part.trim().split('\n');
      const title = lines[0].trim();
      const content = lines.slice(1).join('\n').trim();

      if (title.includes("Current ERP")) sections[AnalysisSection.CURRENT_ERP] = content;
      else if (title.includes("IT Intelligence")) sections[AnalysisSection.IT_NEWS] = content;
      else if (title.includes("Vendor")) sections[AnalysisSection.VENDORS] = content;
      else if (title.includes("Industry Benchmarks")) sections[AnalysisSection.INDUSTRY_LEADERS] = content;
      else if (title.includes("Sales Battlecard")) sections[AnalysisSection.SALES_PITCH] = content;
    });

    return sections;
  };

  const parsedReport = result ? parseReport(result.rawText) : null;

  const handleExport = (format: 'json' | 'csv') => {
    if (!result || !parsedReport) return;

    const filename = `ERP_Report_${params.companyName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}`;
    let content = '';
    let mimeType = '';

    if (format === 'json') {
      const data = {
        meta: {
          timestamp: new Date().toISOString(),
          generatedBy: currentUser.name,
          ...params
        },
        report: parsedReport,
        raw: result.rawText,
        sources: result.groundingChunks
      };
      content = JSON.stringify(data, null, 2);
      mimeType = 'application/json';
    } else if (format === 'csv') {
      // Create CSV with columns: Company, Industry, Product, Section, Content
      const headers = ['Company', 'Industry', 'Product', 'Section Name', 'Content'];
      const rows = Object.entries(parsedReport).map(([section, text]) => {
        // Escape quotes by doubling them, wrap fields in quotes
        const safeText = `"${text.replace(/"/g, '""')}"`;
        return [
          `"${params.companyName}"`,
          `"${params.industry}"`,
          `"${params.myErpProduct}"`,
          `"${section}"`,
          safeText
        ].join(',');
      });
      content = [headers.join(','), ...rows].join('\n');
      mimeType = 'text/csv;charset=utf-8;';
    }

    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsExportMenuOpen(false);
  };

  // Filter history based on permissions
  const visibleHistory = history.filter(item => 
    currentUser.role === 'ADMIN' || item.userId === currentUser.id
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded text-white">
              <TargetIcon className="w-5 h-5" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-slate-800">ERP Intel <span className="text-blue-600">Scout</span></h1>
          </div>
          
          <div className="flex items-center gap-4">
             {/* User Role Switcher for Demo */}
             <div className="relative" ref={userMenuRef}>
                <button 
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full transition-colors"
                >
                  <UserIcon className="w-4 h-4" />
                  <span>{currentUser.name}</span>
                  <ChevronDownIcon className="w-3 h-3" />
                </button>
                
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden animate-fade-in z-50">
                    <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 text-xs text-slate-500 font-semibold uppercase tracking-wider">
                      Switch User Role
                    </div>
                    {MOCK_USERS.map(user => (
                      <button
                        key={user.id}
                        onClick={() => {
                          setCurrentUser(user);
                          setIsUserMenuOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 transition-colors flex items-center gap-2 ${currentUser.id === user.id ? 'text-blue-600 font-semibold bg-blue-50/50' : 'text-slate-600'}`}
                      >
                         {user.role === 'ADMIN' ? <LockIcon className="w-3 h-3" /> : <UserIcon className="w-3 h-3" />}
                         {user.name}
                      </button>
                    ))}
                  </div>
                )}
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-8">
            {/* Input Section */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 transition-all">
              <div className="mb-6 border-b border-slate-100 pb-4 flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-1">Target Analysis</h2>
                    <p className="text-slate-500 text-sm">Generate comprehensive sales intelligence reports.</p>
                </div>
                <button
                    onClick={handleSaveSearch}
                    type="button"
                    className="flex items-center gap-1.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                    title="Save current parameters as a preset"
                >
                    <PlusIcon className="w-4 h-4" />
                    <span>Save Preset</span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <label htmlFor="company" className="block text-sm font-semibold text-slate-700">Target Enterprise</label>
                      <Tooltip content="Enter the full registered legal name for best results (e.g. 'Acme Corp Ltd')." />
                    </div>
                    <div className="relative">
                      <BuildingIcon className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                      <input
                        id="company"
                        type="text"
                        required
                        placeholder="e.g. Acme Manufacturing"
                        className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                        value={params.companyName}
                        onChange={(e) => setParams({ ...params, companyName: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center">
                      <label htmlFor="industry" className="block text-sm font-semibold text-slate-700">Industry Sector</label>
                      <Tooltip content="Be specific. 'Automotive Parts Mfg' yields better benchmarks than just 'Manufacturing'." />
                    </div>
                    <div className="relative">
                      <FactoryIcon className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                      <input
                        id="industry"
                        type="text"
                        placeholder="e.g. Automotive / Retail"
                        className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                        value={params.industry}
                        onChange={(e) => setParams({ ...params, industry: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center">
                    <label htmlFor="product" className="block text-sm font-semibold text-slate-700">Your Solution (The ERP you sell)</label>
                    <Tooltip content="Include specific edition/version if applicable to get precise competitive talking points." />
                  </div>
                  <div className="relative">
                    <SparklesIcon className="absolute left-3 top-3 w-5 h-5 text-indigo-400" />
                    <input
                      id="product"
                      type="text"
                      required
                      placeholder="e.g. SAP S/4HANA, NetSuite"
                      className="w-full pl-10 pr-4 py-2.5 border border-indigo-200 bg-indigo-50/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                      value={params.myErpProduct}
                      onChange={(e) => setParams({ ...params, myErpProduct: e.target.value })}
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className={`
                      w-full flex items-center justify-center gap-2 px-8 py-3 rounded-lg text-white font-semibold shadow-lg transition-all transform hover:-translate-y-0.5
                      ${isLoading ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-500/25'}
                    `}
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <>
                        <SearchIcon className="w-5 h-5" />
                        <span>Generate Intelligence Report</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
              {error && (
                <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg border border-red-100 text-sm text-center">
                  {error}
                </div>
              )}
            </section>

            {/* Results Section */}
            {result && parsedReport && (
              <div ref={resultRef} className="animate-fade-in space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                    <div className="flex items-center gap-3">
                      <h3 className="text-2xl font-bold text-slate-800">Report: <span className="text-blue-600">{params.companyName}</span></h3>
                      <span className="text-xs bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full font-semibold border border-green-200">
                        Complete
                      </span>
                    </div>

                    {/* Export Button */}
                    <div className="relative" ref={exportMenuRef}>
                      <button
                        onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                        className="flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg font-medium text-sm transition-all shadow-sm"
                      >
                        <DownloadIcon className="w-4 h-4" />
                        <span>Export</span>
                        <ChevronDownIcon className="w-3 h-3" />
                      </button>
                      
                      {isExportMenuOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden animate-fade-in z-40">
                          <button
                            onClick={() => handleExport('json')}
                            className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 text-slate-700 transition-colors border-b border-slate-50"
                          >
                            Download as JSON
                          </button>
                          <button
                            onClick={() => handleExport('csv')}
                            className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 text-slate-700 transition-colors"
                          >
                            Download as CSV
                          </button>
                        </div>
                      )}
                    </div>
                </div>

                {/* Top Row: Current State & News */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <SectionCard
                    title={AnalysisSection.CURRENT_ERP}
                    icon={<BuildingIcon className="w-6 h-6" />}
                    content={parsedReport[AnalysisSection.CURRENT_ERP]}
                    colorClass="bg-blue-50"
                  />
                  <SectionCard
                    title={AnalysisSection.IT_NEWS}
                    icon={<TrendingUpIcon className="w-6 h-6" />}
                    content={parsedReport[AnalysisSection.IT_NEWS]}
                    colorClass="bg-amber-50"
                  />
                </div>

                {/* Middle Row: Vendors & Benchmarks */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <SectionCard
                    title={AnalysisSection.VENDORS}
                    icon={<UsersIcon className="w-6 h-6" />}
                    content={parsedReport[AnalysisSection.VENDORS]}
                    colorClass="bg-purple-50"
                  />
                  <SectionCard
                    title={AnalysisSection.INDUSTRY_LEADERS}
                    icon={<FactoryIcon className="w-6 h-6" />}
                    content={parsedReport[AnalysisSection.INDUSTRY_LEADERS]}
                    colorClass="bg-emerald-50"
                  />
                </div>

                {/* Bottom Row: The Battlecard (Full Width) */}
                <div className="grid grid-cols-1 gap-6">
                  <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl opacity-30 group-hover:opacity-50 blur transition duration-200"></div>
                    <div className="relative">
                      <SectionCard
                        title={AnalysisSection.SALES_PITCH}
                        icon={<ShieldCheckIcon className="w-6 h-6" />}
                        content={parsedReport[AnalysisSection.SALES_PITCH]}
                        colorClass="bg-gradient-to-r from-indigo-50 to-blue-50"
                      />
                    </div>
                  </div>
                </div>

                {/* Feedback Section */}
                <div className="flex flex-col items-center justify-center py-8 border-t border-slate-200 mt-8">
                  {!feedback ? (
                    <div className="animate-fade-in flex flex-col items-center">
                      <p className="text-slate-600 font-medium mb-4">Was this report helpful?</p>
                      <div className="flex gap-4">
                        <button 
                          onClick={() => handleFeedback('up')}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-200 bg-white hover:bg-green-50 hover:border-green-200 hover:text-green-700 transition-all shadow-sm hover:shadow text-slate-600 font-medium"
                        >
                          <ThumbsUpIcon className="w-4 h-4" />
                          <span>Yes, helpful</span>
                        </button>
                        <button 
                          onClick={() => handleFeedback('down')}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-700 transition-all shadow-sm hover:shadow text-slate-600 font-medium"
                        >
                          <ThumbsDownIcon className="w-4 h-4" />
                          <span>Not relevant</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="animate-fade-in text-center bg-blue-50/50 px-8 py-4 rounded-xl border border-blue-100">
                      <p className="text-slate-700 font-semibold flex items-center justify-center gap-2 text-lg">
                        {feedback === 'up' ? (
                          <span className="text-green-600 bg-green-100 p-1.5 rounded-full"><ThumbsUpIcon className="w-5 h-5" /></span>
                        ) : (
                          <span className="text-slate-500 bg-slate-100 p-1.5 rounded-full"><ThumbsUpIcon className="w-5 h-5" /></span>
                        )}
                        Thank you for your feedback!
                      </p>
                      <p className="text-sm text-slate-500 mt-1">We've logged your input to improve future AI models.</p>
                    </div>
                  )}
                </div>

                {/* Grounding Sources */}
                {result.groundingChunks.length > 0 && (
                  <div className="mt-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-2 mb-4 text-slate-800 font-semibold">
                      <LinkIcon className="w-5 h-5 text-slate-400" />
                      <h4>Sources & References</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {result.groundingChunks.map((chunk, index) => (
                        chunk.web && (
                          <a 
                            key={index} 
                            href={chunk.web.uri} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 p-3 text-sm text-slate-600 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-100 rounded-lg transition-colors truncate"
                          >
                            <div className="min-w-[4px] h-[4px] rounded-full bg-slate-400"></div>
                            <span className="truncate">{chunk.web.title || chunk.web.uri}</span>
                          </a>
                        )
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar / Repository */}
          <div className="lg:col-span-4 space-y-6">
             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden sticky top-24 flex flex-col max-h-[calc(100vh-150px)]">
                {/* Tab Header */}
                <div className="flex border-b border-slate-200">
                  <button 
                    onClick={() => setSidebarTab('history')}
                    className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${sidebarTab === 'history' ? 'text-blue-600 border-b-2 border-blue-600 bg-slate-50' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <HistoryIcon className="w-4 h-4" />
                    History
                  </button>
                  <button 
                    onClick={() => setSidebarTab('saved')}
                    className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${sidebarTab === 'saved' ? 'text-blue-600 border-b-2 border-blue-600 bg-slate-50' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <BookmarkIcon className="w-4 h-4" />
                    Presets
                  </button>
                </div>
                
                <div className="overflow-y-auto p-2 flex-grow">
                   {/* HISTORY TAB CONTENT */}
                   {sidebarTab === 'history' && (
                     visibleHistory.length === 0 ? (
                       <div className="text-center py-10 px-4">
                         <div className="bg-slate-50 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                           <SearchIcon className="w-5 h-5 text-slate-300" />
                         </div>
                         <p className="text-sm text-slate-500">No reports found.</p>
                         {currentUser.role === 'ADMIN' ? (
                           <p className="text-xs text-slate-400 mt-1">The team hasn't generated any reports yet.</p>
                         ) : (
                           <p className="text-xs text-slate-400 mt-1">Reports you generate will appear here.</p>
                         )}
                       </div>
                     ) : (
                       <div className="space-y-2">
                         {visibleHistory.map((item) => (
                           <div 
                             key={item.id}
                             onClick={() => loadFromHistory(item)}
                             className="group p-3 rounded-lg border border-transparent hover:border-slate-200 hover:bg-slate-50 cursor-pointer transition-all"
                           >
                             <div className="flex justify-between items-start mb-1">
                                <span className="font-semibold text-slate-800 text-sm line-clamp-1">{item.params.companyName}</span>
                                <span className="text-[10px] text-slate-400 whitespace-nowrap">{new Date(item.timestamp).toLocaleDateString()}</span>
                             </div>
                             <div className="flex items-center justify-between text-xs text-slate-500">
                                <span>{item.params.industry || 'No Industry'}</span>
                                {currentUser.role === 'ADMIN' && (
                                  <span className="flex items-center gap-1 text-xs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                                    <UserIcon className="w-3 h-3" /> {item.userName.split(' ')[0]}
                                  </span>
                                )}
                             </div>
                           </div>
                         ))}
                       </div>
                     )
                   )}

                   {/* SAVED SEARCHES TAB CONTENT */}
                   {sidebarTab === 'saved' && (
                      savedSearches.length === 0 ? (
                        <div className="text-center py-10 px-4">
                          <div className="bg-slate-50 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                            <BookmarkIcon className="w-5 h-5 text-slate-300" />
                          </div>
                          <p className="text-sm text-slate-500">No saved presets.</p>
                          <p className="text-xs text-slate-400 mt-1">Use the "Save Preset" button above the form to save parameters.</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {savedSearches.map((item) => (
                            <div 
                              key={item.id}
                              onClick={() => loadSavedSearch(item)}
                              className="group p-3 rounded-lg border border-slate-100 bg-white hover:border-blue-200 hover:bg-blue-50 cursor-pointer transition-all shadow-sm"
                            >
                              <div className="flex justify-between items-start mb-1">
                                <span className="font-semibold text-slate-800 text-sm line-clamp-1">{item.name}</span>
                                <button 
                                  onClick={(e) => handleDeleteSavedSearch(item.id, e)}
                                  className="text-slate-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                  title="Delete Preset"
                                >
                                  <TrashIcon className="w-4 h-4" />
                                </button>
                              </div>
                              <div className="text-xs text-slate-500 space-y-1">
                                <div className="flex items-center gap-1">
                                  <FactoryIcon className="w-3 h-3" /> {item.params.industry || 'N/A'}
                                </div>
                                <div className="flex items-center gap-1">
                                  <SparklesIcon className="w-3 h-3" /> {item.params.myErpProduct || 'N/A'}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                   )}
                </div>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;