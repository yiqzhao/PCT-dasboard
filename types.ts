
export interface PatentData {
  国际申请号: string;
  专利名称: string;
  业务类型: string;
  审查阶段: string;
  审查单位: string;
  审查部门: string;
  "审查处/室": string;
  主审员代码: string;
  主审员: string;
  复核员代码: string;
  复核员: string;
  申请语言: string;
  国际申请日: string;
  最早优先权日: string;
  ISA收到日: string;
  审限日: string;
  局级配送日: string;
  审查员出案日: string;
  部级出案日: string; // Ministry-level Issuance Date
  主审: string;
  复查: string;
  附加费: number | string;
  标准件: number; // The primary metric
  统计年份: string | number;
}

export interface DashboardFilters {
  section: string;
  examiner: string;
  dateRange: [string, string];
}

export interface AggregatedMetric {
  name: string;
  value: number;
}
