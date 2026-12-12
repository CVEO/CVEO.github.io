// 署名按出版物逐项核对。项目对应依据见 docs/成果关联依据.md。
export const authors: Record<string, string> = {
  'Zhang, Xiaodong': 'pi', 'Chen, Guanzhou': 'researcher-cgz',
  'Wang, Jiaqi': 'member-wangjiaqi', 'Tan, Xiaoliang': 'member-txl',
  'Wang, Tong': 'advisor-wangtong', 'Guo, Wenchao': 'member-guowenchao',
  'Li, Xuyang': 'member-lixuyang', 'Zhu, Kun': 'advisor-zhukun',
  'Cao, Jinzhou': 'advisor-caojinzhou', 'Cheng, Juexiao': 'member-undergraduate-cjx',
  'Huang, Xiangru': 'member-undergraduate-hxr', 'Wang, Zifan': 'research-assistant-wangzifan'
}

interface Spotlight {
  name: string
  volume: number
  projects: string[]
  zh: [string, string, string]
  en: [string, string, string]
  zhSteps: [string, string, string]
  chart?: { labels: string[], values: number[], max: number, en: string, zh: string }
  steps: [string, string, string]
}

const transfer = 'land-cover-transfer'
const fewShot = 'few-shot-land-cover'

export const spotlights: Record<string, Spotlight> = {
  'our/mssdf': {
    name: 'MSSDF', volume: 129, projects: [transfer, fewShot],
    zh: ['怎样用未标注的多模态影像学习地物特征？','通过自监督蒸馏，从配对的正射影像和数字表面模型中学习共享表征，再将这些特征用于下游任务。','配套的 HR-Pairs 数据集包含 64 万对分辨率为 5 厘米的正射影像和数字表面模型。项目仓库提供数据与预训练权重入口。'],
    en: ['Learning from unlabeled image pairs','MSSDF distills shared features from orthophotos and digital surface models without requiring manual labels for pretraining.','The HR-Pairs dataset contains 640,000 paired samples at 5 cm resolution. The repository links to the dataset and pretrained checkpoints.'],
    zhSteps: ['正射影像与数字表面模型','自监督蒸馏','共享特征'],
    steps: ['DOM + DSM','Self-supervised distillation','Shared features']
  },
  'our/stars': {
    name: 'STARS', volume: 151, projects: [transfer, fewShot],
    zh: ['缺少一种传感器数据，如何分割地物？','STARS 通过双向特征转换与非对称对齐缓解特征坍塌，再按类别均衡采样像素，建立不同模态间的语义对应。','论文在 EarthMiss、WHU-OPT-SAR 和 ISPRS Potsdam 上验证了方法在模态缺失时的分割表现。'],
    en: ['Mapping land cover when an input is missing','STARS combines bidirectional feature translation with asymmetric alignment. Class-balanced pixel sampling helps match semantics across sensors.','The authors evaluated segmentation with missing inputs on EarthMiss, WHU-OPT-SAR and ISPRS Potsdam.'],
    zhSteps: ['部分模态缺失','跨模态特征对齐','地物分割图'],
    steps: ['Partial observations','Feature alignment','Semantic map']
  },
  'our/facts': {
    name: 'FACTS', volume: 71, projects: [transfer, fewShot],
    zh: ['怎样修复三维建筑立面上的纹理缺损？','借助预训练扩散模型恢复缺失纹理，无需针对每个场景重新训练。评估时同时考察立面直线、边缘与整体结构。','在真实场景 RUF-3D 与合成数据 SFDB 上评估修复效果，论文报告了结构保真度的改善。'],
    en: ['Restoring textures on building facades','FACTS uses a pretrained diffusion model to repair damaged facade textures without scene-specific training.','Evaluation on RUF-3D and SFDB examines architectural fidelity, including the straightness and consistency of edges.'],
    zhSteps: ['受损立面','零样本扩散修复','修复后的纹理'],
    steps: ['Damaged facade','Zero-shot diffusion','Restored texture']
  },
  'our/trigeonet': {
    name: 'TriGeoNet', volume: 148, projects: [],
    zh: ['复杂地表上的卫星立体影像怎样精确匹配？','把影像特征拆分为三路，联合几何和统计信息估计视差，用于生成数字表面模型。','论文报告的端点误差在 US3D 上为 0.983 像素，在 WHU-Stereo 上为 1.511 像素。'],
    en: ['Matching satellite stereo pairs','TriGeoNet splits image features into three streams and combines geometric and statistical information to estimate disparity for surface reconstruction.','Reported endpoint errors were 0.983 pixels on US3D and 1.511 pixels on WHU-Stereo.'],
    zhSteps: ['立体像对','视差估计','数字表面模型'],
    chart: { labels: ['US3D','WHU-Stereo'], values: [0.983,1.511], max: 2, en: 'Endpoint error (pixels)', zh: '端点误差（像素）' },
    steps: ['Stereo pair','Disparity estimation','Surface model']
  },
  'our/roofstructnet': {
    name: 'RoofStructNet', volume: 331, projects: [transfer],
    zh: ['怎样从屋顶线条恢复多层次建筑模型？','从遥感影像中提取屋顶结构和拓扑关系，结合数字表面模型提供的高度信息，重建不同细节层次的建筑。','论文报告的 msAP 相比次优方法在 VWB 和 RoofMapSet 上分别提高 3.78 和 2.95 个百分点。'],
    en: ['From roof topology to 3D buildings','RoofStructNet extracts connected roof structures and combines them with surface heights to reconstruct buildings at multiple levels of detail.','The study reports msAP gains of 3.78 percentage points on VWB and 2.95 on RoofMapSet over the runner-up method.'],
    zhSteps: ['屋顶影像','拓扑与高度融合','三维建筑模型'],
    chart: { labels: ['VWB','RoofMapSet'], values: [3.78,2.95], max: 4, en: 'msAP gain (percentage points)', zh: 'msAP 提升（百分点）' },
    steps: ['Roof imagery','Topology + height','3D buildings']
  }
}
