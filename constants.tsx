
import { PatentData } from './types';

// Utility to generate random dates within a year
const getRandomDate = (year: number) => {
  const month = Math.floor(Math.random() * 12) + 1;
  const day = Math.floor(Math.random() * 28) + 1;
  return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
};

export const MOCK_DATA: PatentData[] = Array.from({ length: 150 }).map((_, i) => ({
  国际申请号: `PCT/CN2024/${100000 + i}`,
  专利名称: `一种基于AI的${['图像处理', '语音识别', '数据加密', '半导体制造', '量子计算'][i % 5]}系统`,
  业务类型: i % 2 === 0 ? '发明' : '实用新型',
  审查阶段: '实审',
  审查单位: '专利局',
  审查部门: '电学部',
  "审查处/室": `审查${(i % 5) + 1}处`,
  主审员代码: `EX${(i % 10) + 100}`,
  主审员: ['张伟', '李芳', '王洋', '刘晓', '陈杰', '杨光', '赵敏', '周涛', '吴越', '徐华'][i % 10],
  复核员代码: 'REV001',
  复核员: '严明',
  申请语言: '中文',
  国际申请日: '2023-01-01',
  最早优先权日: '2022-06-15',
  ISA收到日: '2023-02-10',
  审限日: '2025-01-01',
  局级配送日: '2024-03-01',
  审查员出案日: '2024-05-15',
  部级出案日: getRandomDate(2024),
  主审: '是',
  复查: '否',
  附加费: 0,
  标准件: Math.floor(Math.random() * 5) + 1,
  统计年份: '2024'
}));
