
import React, { useState, useMemo, useEffect } from 'react';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend 
} from 'recharts';
import { Package, Users, FileText, Activity, Download, Upload, TrendingUp, Award } from 'lucide-react';
import * as XLSX from 'xlsx';

import { PatentData, DashboardFilters } from './types';
import { MOCK_DATA } from './constants';
import { aggregateByField, aggregateByDate, calculateKPIs } from './utils/dataProcessor';
import KPICard from './components/KPICard';
import Sidebar from './components/Sidebar';

const App: React.FC = () => {
  const [data, setData] = useState<PatentData[]>(MOCK_DATA);
  const [filters, setFilters] = useState<DashboardFilters>({
    section: 'All',
    examiner: 'All',
    dateRange: ['', '']
  });

  // Filter logic
  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchSection = filters.section === 'All' || item["审查处/室"] === filters.section;
      const matchExaminer = filters.examiner === 'All' || item.主审员 === filters.examiner;
      const date = item.部级出案日;
      const matchDateStart = !filters.dateRange[0] || date >= filters.dateRange[0];
      const matchDateEnd = !filters.dateRange[1] || date <= filters.dateRange[1];
      
      return matchSection && matchExaminer && matchDateStart && matchDateEnd;
    });
  }, [data, filters]);

  // Aggregations
  const kpis = useMemo(() => calculateKPIs(filteredData), [filteredData]);
  const trendData = useMemo(() => aggregateByDate(filteredData), [filteredData]);
  const rankBySection = useMemo(() => aggregateByField(filteredData, "审查处/室").slice(0, 10), [filteredData]);
  const rankByExaminer = useMemo(() => aggregateByField(filteredData, "主审员").slice(0, 10), [filteredData]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const jsonData = XLSX.utils.sheet_to_json(ws) as PatentData[];
      
      // Basic cleaning: ensure "标准件" is a number
      const cleanedData = jsonData.map(item => ({
        ...item,
        标准件: typeof item.标准件 === 'number' ? item.标准件 : parseFloat(String(item.标准件)) || 0
      }));
      
      setData(cleanedData);
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar filters={filters} setFilters={setFilters} rawData={data} />
      
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">业务概览</h2>
            <p className="text-slate-500 mt-1">
              基于部级出案日的标准件累计统计数据
            </p>
          </div>
          
          <div className="flex gap-3">
            <label className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer shadow-sm">
              <Upload size={16} />
              导入 Excel
              <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleFileUpload} />
            </label>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-100">
              <Download size={16} />
              导出报告
            </button>
          </div>
        </header>

        {/* KPI Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard 
            title="累计标准件总量" 
            value={kpis.totalStandardUnits} 
            unit="Units" 
            icon={<Package size={24} />} 
            color="bg-blue-500" 
          />
          <KPICard 
            title="统计申请案件数" 
            value={kpis.totalApplications} 
            unit="Items" 
            icon={<FileText size={24} />} 
            color="bg-emerald-500" 
          />
          <KPICard 
            title="人均标准件产出" 
            value={kpis.avgUnitsPerApp} 
            unit="Units/App" 
            icon={<Activity size={24} />} 
            color="bg-amber-500" 
          />
          <KPICard 
            title="活跃主审员数" 
            value={kpis.uniqueExaminers} 
            unit="Persons" 
            icon={<Users size={24} />} 
            color="bg-indigo-500" 
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Trend Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <TrendingUp size={18} className="text-blue-500" />
                标准件累计趋势 (按月份)
              </h3>
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    name="标准件"
                    stroke="#3b82f6" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} 
                    activeDot={{ r: 6, strokeWidth: 0 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Section Ranking */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Award size={18} className="text-emerald-500" />
                处室标准件排名 (Top 10)
              </h3>
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rankBySection} layout="vertical" margin={{ left: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <YAxis 
                    type="category" 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 12}} 
                    width={80}
                  />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" name="标准件" radius={[0, 4, 4, 0]} barSize={20}>
                    {rankBySection.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#d1fae5'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Examiner Ranking */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Users size={18} className="text-amber-500" />
                主审员标准件累计排行 (Top 10)
              </h3>
            </div>
            <div className="chart-container" style={{ height: '400px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rankByExaminer}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="top" align="right" />
                  <Bar dataKey="value" name="累计标准件" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={40}>
                    {rankByExaminer.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index < 3 ? '#f59e0b' : '#fef3c7'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Data Table Section */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-800">数据详情明细</h3>
            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-full font-medium">
              共 {filteredData.length} 条记录
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-medium">
                  <th className="px-6 py-4">国际申请号</th>
                  <th className="px-6 py-4">专利名称</th>
                  <th className="px-6 py-4">审查处/室</th>
                  <th className="px-6 py-4">主审员</th>
                  <th className="px-6 py-4">部级出案日</th>
                  <th className="px-6 py-4">业务类型</th>
                  <th className="px-6 py-4 text-right">标准件</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredData.slice(0, 10).map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-600">{row.国际申请号}</td>
                    <td className="px-6 py-4 font-medium text-slate-800 truncate max-w-xs">{row.专利名称}</td>
                    <td className="px-6 py-4 text-slate-600">{row["审查处/室"]}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold">
                          {row.主审员[0]}
                        </div>
                        {row.主审员}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{row.部级出案日}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${row.业务类型 === '发明' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                        {row.业务类型}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900">{row.标准件}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredData.length > 10 && (
              <div className="p-4 text-center text-slate-400 text-xs italic">
                ... 仅展示前 10 条明细数据
              </div>
            )}
          </div>
        </div>
      </main>
      
      {/* External Scripts for XLSX parsing */}
      <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
    </div>
  );
};

export default App;
