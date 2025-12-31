
import React from 'react';

interface KPICardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ReactNode;
  color: string;
}

const KPICard: React.FC<KPICardProps> = ({ title, value, unit, icon, color }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-start space-x-4">
      <div className={`p-3 rounded-lg ${color} bg-opacity-10 text-${color.split('-')[1]}-600`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="flex items-baseline space-x-1">
          <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
          {unit && <span className="text-xs text-slate-400 font-medium">{unit}</span>}
        </div>
      </div>
    </div>
  );
};

export default KPICard;
