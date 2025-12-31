
import { PatentData, AggregatedMetric } from '../types';

export const aggregateByField = (data: PatentData[], field: keyof PatentData): AggregatedMetric[] => {
  const map = new Map<string, number>();
  data.forEach(item => {
    const key = String(item[field]);
    const value = typeof item.标准件 === 'number' ? item.标准件 : parseFloat(String(item.标准件)) || 0;
    map.set(key, (map.get(key) || 0) + value);
  });

  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
};

export const aggregateByDate = (data: PatentData[]): AggregatedMetric[] => {
  const map = new Map<string, number>();
  data.forEach(item => {
    const dateStr = item.部级出案日;
    if (!dateStr) return;
    
    // Group by month: YYYY-MM
    const month = dateStr.substring(0, 7);
    const value = typeof item.标准件 === 'number' ? item.标准件 : parseFloat(String(item.标准件)) || 0;
    map.set(month, (map.get(month) || 0) + value);
  });

  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => a.name.localeCompare(b.name));
};

export const calculateKPIs = (data: PatentData[]) => {
  const totalStandardUnits = data.reduce((acc, curr) => acc + (Number(curr.标准件) || 0), 0);
  const totalApplications = data.length;
  const avgUnitsPerApp = totalApplications ? (totalStandardUnits / totalApplications).toFixed(2) : '0';
  const uniqueExaminers = new Set(data.map(d => d.主审员)).size;
  
  return {
    totalStandardUnits,
    totalApplications,
    avgUnitsPerApp,
    uniqueExaminers
  };
};
