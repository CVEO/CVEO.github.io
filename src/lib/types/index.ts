export type PatentType = '发明专利' | '实用新型专利' | '软件著作权';
export type PatentStatus = '已授权' | '已登记' | '申请中' | '审查中';

export interface Patent {
  type: PatentType;
  title: string;
  patentNumber: string;
  grantDate: string;
  status?: PatentStatus;
  inventors?: string[];
  abstract?: string;
}

export interface Paper {
  title: string;
  journal: string;
  date: string;
  authors: string[];
  link?: string;
  wechatArticle?: string;
  codeDataLink?: string;
  abstract?: string;
  partition?: '中科院一区' | '中科院二区' | '中科院三区' | '中科院四区';
  ccfPartition?: 'CCF-A' | 'CCF-B' | 'CCF-C';
  equalFirst?: number[];
  corresponding?: number[];
  otherContributions?: Array<{
    authorIndex: number;
    symbol: string;
    description: string;
  }>;
}

export interface Member {
  name: string;
  role: string;
  group?: 'Professor' | 'Researcher' | 'ResearchAssistant' | 'PhD' | 'Master' | 'Undergrad' | 'Advisor';
  photo?: string;
  bio?: string;
  externalLink?: string;
  research?: string;  // 研究方向字段
}

export interface Project {
  id?: string;
  title: string;
  period?: string;
  status: '在研' | '已结题';
  source?: string;
  level: '国家级' | '省部级' | '社会服务';
}

export interface Award {
  title: string;
  year: string;
  level: string;
}

export interface NewsItem {
  date: string;           // 日期 YYYY-MM-DD
  title: string;          // 新闻标题
  id: string;             // 唯一标识符
  url?: string;           // 可选：跳转链接
  image?: string;         // 可选：新闻图片路径
  description?: string;   // 可选：简短描述（1-2句话）
}

export interface TeamStats {
  label: string;
  value: string;
  unit: string;
}

export interface ResearchField {
  title: string;
  description: string;
}

export interface CollaborationCard {
  title: string;
  description: string;
  icon: string;
  link: string;
  count: string;
}

export interface Partner {
  name: string;
  logo?: string;
  website?: string;
  description?: string;
}

export interface ResearchCenter {
  name: string;
  partners: string[];
  type: string;
  established: string;
  description: string;
  focusAreas?: string[];
  image?: string;          // 4:3牌匾图片路径
  shortDescription?: string; // 简短描述（用于卡片展示）
}

export interface AboutData {
  teamName: string;
  leader: string;
  affiliation: string;
  introduction: string;
  researchFields: ResearchField[];
  stats: TeamStats[];
  collaborationCards: CollaborationCard[];
}

export interface SoftwareImage {
  src: string;
  alt: string;
  caption?: string;
  /** 效果展示画幅：2.2/1（默认，对比长图）或 16/10（界面截图，不裁切） */
  aspect?: '2.2/1' | '16/10';
}

export interface SoftwareTool {
  slug: string;
  name: string;
  tagline: string;
  status: string;
  distribution: string;
  highlights: string[];
  tags: string[];
  partners: string[];
  relatedPapers?: string[];
  /** 关联论文区块的标题，默认「源自论文」 */
  paperLabel?: string;
  award?: string;
  articleUrl?: string;
  usageNote?: string;
  /** 详情页导语，按段分列 */
  intro?: string[];
  /** 详情页 Hero 中状态徽标旁的附加徽标（如「MIT 开源」） */
  meta?: string[];
  /** 「获取方式」卡片里的外链按钮（如 GitHub 仓库、npm 包） */
  links?: { label: string; href: string }[];
  /** 「获取方式」卡片里的终端安装命令 */
  install?: { label: string; command: string };
  /** Agent 工具表 */
  agentTools?: {
    note?: string;
    items: { name: string; desc: string }[];
  };
  /** 效果展示下方的说明（如示例数据来源） */
  showcaseNote?: string;
  images?: {
    hero?: SoftwareImage;
    showcase?: SoftwareImage[];
  };
}
