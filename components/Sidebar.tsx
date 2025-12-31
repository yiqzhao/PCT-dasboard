
import React from 'react';
import { Filter, User, Home, Calendar } from 'lucide-react';
import { DashboardFilters, PatentData } from '../types';

interface SidebarProps {
  filters: DashboardFilters;
  setFilters: React.Dispatch<React.SetStateAction<DashboardFilters>>;
  rawData: PatentData[];
}

const Sidebar: React.FC<SidebarProps> = ({ filters, setFilters, rawData }) => {
  const sections = Array.from(new Set(rawData.map(d => d["审查处/室"]))).sort();
  const examiners = Array.from(new Set(rawData.map(d => d.主审员))).sort();

  return (
    <div className="w-72 bg-white border-r border-slate-200 h-screen sticky top-0 overflow-y-auto p-6 flex flex-col space-y-8">
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <Home size={18} />
          </div>
          专利审查看板
        </h1>

        <div className="space-y-6">
          <section>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block flex items-center gap-2">
              <Filter size={14} /> 审查处/室
            </label>
            <select
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={filters.section}
              onChange={(e) => setFilters(prev => ({ ...prev, section: e.target.value }))}
            >
              <option value="All">全部处室</option>
              {sections.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </section>

          <section>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block flex items-center gap-2">
              <User size={14} /> 主审员
            </label>
            <select
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={filters.examiner}
              onChange={(e) => setFilters(prev => ({ ...prev, examiner: e.target.value }))}
            >
              <option value="All">全部主审员</option>
              {examiners.map(ex => (
                <option key={ex} value={ex}>{ex}</option>
              ))}
            </select>
          </section>

          <section>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block flex items-center gap-2">
              <Calendar size={14} /> 部级出案日 (起始)
            </label>
            <input
              type="date"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={filters.dateRange[0]}
              onChange={(e) => setFilters(prev => ({ ...prev, dateRange: [e.target.value, prev.dateRange[1]] }))}
            />
          </section>

          <section>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block flex items-center gap-2">
              <Calendar size={14} /> 部级出案日 (截止)
            </label>
            <input
              type="date"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={filters.dateRange[1]}
              onChange={(e) => setFilters(prev => ({ ...prev, dateRange: [prev.dateRange[0], e.target.value] }))}
            />
          </section>
        </div>
      </div>

      <div className="pt-8 border-t border-slate-100 mt-auto">
        <button 
          onClick={() => setFilters({ section: 'All', examiner: 'All', dateRange: ['', ''] })}
          className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-sm font-medium transition-colors"
        >
          重置筛选
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
