/**
 * Demo 测试数据 - 用于面试演示
 */

export const demoCases = [
  {
    name: '🎯 互联网产品经理',
    description: '适合展示数据分析、用户增长场景',
    data: {
      name: "张三",
      age: 28,
      occupation: "高级产品经理",
      company: "某互联网大厂",
      skills: ["数据分析", "用户调研", "原型设计", "A/B 测试", "敏捷开发"],
      achievements: [
        "主导日活百万的产品改版，用户留存提升 25%",
        "搭建用户增长体系，3 个月获客 50 万+",
        "优化核心转化漏斗，GMV 提升 30%"
      ],
      projects: [
        {
          name: "智能推荐系统",
          role: "产品负责人",
          impact: "点击率提升 40%"
        },
        {
          name: "会员增长计划",
          role: "核心 PM",
          impact: "付费转化率提升 18%"
        }
      ],
      goals: "成为产品专家，深耕 AI 应用方向"
    }
  },
  
  {
    name: '👨‍💻 全栈开发工程师',
    description: '适合展示技术能力、项目经验',
    data: {
      name: "李四",
      age: 26,
      occupation: "全栈工程师",
      company: "创业公司",
      skills: ["JavaScript", "Vue3", "Node.js", "Python", "Docker", "AWS"],
      achievements: [
        "从 0 搭建 SaaS 平台，服务 1000+ 企业客户",
        "优化核心接口性能，响应时间从 2s 降至 200ms",
        "搭建 CI/CD 流水线，部署效率提升 10 倍"
      ],
      projects: [
        {
          name: "企业级低代码平台",
          role: "技术负责人",
          impact: "开发效率提升 300%"
        },
        {
          name: "实时数据大屏",
          role: "前端主程",
          impact: "支持百万级数据实时渲染"
        }
      ],
      goals: "深入云原生架构，成为技术专家"
    }
  },
  
  {
    name: '📊 数据分析师',
    description: '适合展示数据处理、商业洞察能力',
    data: {
      name: "王五",
      age: 29,
      occupation: "数据分析专家",
      company: "电商平台",
      skills: ["SQL", "Python", "Tableau", "机器学习", "AB 实验"],
      achievements: [
        "搭建经营分析体系，支撑 10 亿级 GMV 决策",
        "发现关键增长机会点，带动营收增长 5000 万",
        "建立用户分群模型，营销 ROI 提升 3 倍"
      ],
      projects: [
        {
          name: "用户生命周期管理",
          role: "数据负责人",
          impact: "LTV 提升 35%"
        },
        {
          name: "智能定价系统",
          role: "算法 PM",
          impact: "利润率提升 8 个百分点"
        }
      ],
      goals: "深耕数据科学，探索 AI 商业应用"
    }
  },
  
  {
    name: '🎨 UI/UX设计师',
    description: '适合展示设计能力、用户体验优化',
    data: {
      name: "赵六",
      age: 27,
      occupation: "高级 UI/UX设计师",
      company: "设计公司",
      skills: ["Figma", "用户研究", "交互设计", "动效设计", "设计系统"],
      achievements: [
        "重构核心产品视觉体系，NPS 提升 40 分",
        "搭建设计系统，团队效率提升 50%",
        "作品获得 Red Dot 设计大奖"
      ],
      projects: [
        {
          name: "金融 App  redesign",
          role: "设计负责人",
          impact: "用户满意度 4.2→4.8"
        },
        {
          name: "B 端后台设计系统",
          role: "主设计师",
          impact: "覆盖 50+ 业务线"
        }
      ],
      goals: "成为产品体验专家，深耕 B 端设计"
    }
  },
  
  {
    name: '📱 新媒体运营',
    description: '适合展示内容创作、粉丝增长能力',
    data: {
      name: "钱七",
      age: 25,
      occupation: "新媒体运营主管",
      company: "MCN 机构",
      skills: ["内容策划", "短视频", "社群运营", "数据分析", "品牌营销"],
      achievements: [
        "从 0 孵化百万粉账号，单条视频播放 5000 万+",
        "搭建私域流量池，转化率行业领先 3 倍",
        "策划现象级营销活动，曝光 2 亿+"
      ],
      projects: [
        {
          name: "知识付费 IP 打造",
          role: "运营负责人",
          impact: "年营收破千万"
        },
        {
          name: "品牌跨界联名",
          role: "项目 PM",
          impact: "ROI 1:8"
        }
      ],
      goals: "深耕内容电商，打造个人 IP 矩阵"
    }
  }
];

/**
 * 一键填充 Demo 数据到页面
 * 使用方法：在浏览器控制台执行 window.fillDemoData(0)
 */
export function fillDemoData(index = 0) {
  const demo = demoCases[index];
  console.log(`✅ 已加载演示用例：${demo.name}`);
  console.log('数据:', demo.data);
  return demo.data;
}

// 挂载到全局
if (typeof window !== 'undefined') {
  window.demoCases = demoCases;
  window.fillDemoData = fillDemoData;
}
