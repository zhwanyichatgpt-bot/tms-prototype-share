// 至小简 AI 工作台首页：7 个业务场景 + AI 智搜
// 口径：discussions/common/products/lianyun/2026-11-26_至小简AI助手评审/07_五大能力五级思维导图.md
// 设计稿：design/common/products/lianyun/web/2026-12-01-至小简AI工作台场景首页设计稿/场景首页-codex-v4.png
// 使用量（usage）为原型示例数字，上线前需与研发确认统计口径
// 场景卡各展示一条按客户业务数据生成的价值行：doc 单据与状态 / lines 业务信息 / reason 人工原因 / ai 解法 / gain 收益 / action 主按钮；数字为原型示例

import { homeSceneDetails } from './home-scene-details.js'
import quoteImg from './assets/home-scenes/scene-quote.png'
import orderImg from './assets/home-scenes/scene-order.png'
import dispatchImg from './assets/home-scenes/scene-dispatch.png'
import trackingImg from './assets/home-scenes/scene-tracking.png'
import riskImg from './assets/home-scenes/scene-risk.png'
import settlementImg from './assets/home-scenes/scene-settlement.png'
import businessImg from './assets/home-scenes/scene-business.png'
import qaImg from './assets/home-scenes/scene-qa.png'

// 价值维度：颜色与图标
export const valueKinds = {
  labor: { color: '#2F6BFF', icon: 'bolt' },       // 省人工 / 省时间
  earn: { color: '#16A34A', icon: 'coin' },        // 多挣钱
  loss: { color: '#F97316', icon: 'shield' },      // 少亏钱
  error: { color: '#7B61FF', icon: 'target' },     // 少出错
  template: { color: '#0EA5A4', icon: 'file' },    // 免改模板
  cash: { color: '#0EA5A4', icon: 'wallet' },      // 早回款
  see: { color: '#2F6BFF', icon: 'eye' },          // 看得清
  trace: { color: '#2F6BFF', icon: 'search' },     // 追得到
  learn: { color: '#2F6BFF', icon: 'cap' },        // 好上手
}

// 价值维度图标（线性 SVG 路径，首页卡片与场景详情弹窗共用）
export const valueIconPaths = {
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8z',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v10m-3-7.5c0-1 1.3-1.5 3-1.5s3 .7 3 1.8c0 2.7-6 1.5-6 4.2 0 1.1 1.3 1.8 3 1.8s3-.5 3-1.5',
  shield: 'M12 3 5 6v5c0 4.4 3 8.3 7 9.5 4-1.2 7-5.1 7-9.5V6l-7-3zm-3 9 2 2 4-4',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 4a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
  file: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4',
  wallet: 'M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7zm0 0 11-3v3m1 6h4',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4-4',
  cap: 'M2 9l10-5 10 5-10 5-10-5zm4 2v5c2 2 10 2 12 0v-5',
}

export const heroExamples = ['把这张发货表建成托运单', '华盛这批原煤能按期拉完吗', '路耗超标怎么扣？']

export const homeScenes = [
  {
    id: 'quote', name: 'AI 报价', image: quoteImg, tint: '#FFF4EA',
    usage: '累计出报价 4.2 万份',
    slogan: '报价快一步，利润和选择都算清',
    values: [
      {
        kind: 'loss', label: '联运报价不漏项', gain: '这单少亏 1.8 万',
        doc: '报价方案',
        lines: [
          { icon: 'party', text: '福欣特钢 · 钢材 2,000 吨' },
          { icon: 'route', text: '公水联运：三明 → 马尾港 → 天津' },
          { icon: 'metric', text: '预估 128 元/吨，实际 137 元/吨' },
        ],
        reason: '报价时漏了马尾港港杂费和到港后的二次短驳，联运段多，人工逐段拼费用最容易漏',
        ai: 'AI 按每段实际费用拼出成本，短驳、港杂、装卸一项不落',
        action: { text: '看这单成本差在哪', target: '报价方案', carry: '福欣特钢这单的预估成本与实际成本对比' },
      },
    ],
    abilities: ['生成报价草稿', '报价毛利测算', '多家智能比价'],
    example: '核对华盛三明经马尾港到天津这单的联运成本',
    detail: homeSceneDetails.quote,
  },
  {
    id: 'order', name: 'AI 建单', image: orderImg, tint: '#EAF2FF',
    usage: '累计建单 38.6 万单',
    slogan: '微信、表格、照片扔进来，单据就录好',
    values: [
      {
        kind: 'labor', label: '一句话建单', gain: '26 分钟 → 3 分钟',
        doc: '托运单 · 待执行',
        lines: [
          { icon: 'party', text: '华盛 · 原煤 600 吨' },
          { icon: 'route', text: '龙岩矿区 → 三明二钢' },
          { icon: 'metric', text: '这张托运单手动填写 26 分钟' },
        ],
        reason: '货品、吨数、装卸地址、联系人，都要对着聊天记录一项项敲进去',
        ai: '发图片或一段话，AI 3 分钟生成托运单，核对后就能发布',
        action: { text: '去 AI 建托运单', page: 'waybillManage' },
      },
    ],
    abilities: ['建托运单', '建运输计划', { name: '识别磅单箱号', badge: '新' }],
    example: '把这张发货表建成托运单',
    detail: homeSceneDetails.order,
  },
  {
    id: 'dispatch', name: 'AI 调度', image: dispatchImg, tint: '#E8F8F7',
    usage: '累计排车 21.3 万车次',
    slogan: '就近派车、配好回程，车不空跑',
    values: [
      {
        kind: 'loss', label: '回程不空跑', gain: '一趟省约 1,300 元',
        doc: '运输任务 · 已完成',
        lines: [
          { icon: 'party', text: '闽A·3K217 · 鼎信钢材' },
          { icon: 'route', text: '福州 → 三明二钢，卸货后空返福州' },
          { icon: 'metric', text: '空驶 260 公里' },
        ],
        reason: '三明二钢就有回福州的公路运输计划还没派车，人工却从福州另派了一台空车',
        ai: 'AI 在车辆卸货前，就把回程公路运输计划匹配给这台车',
        action: { text: '去调度中心匹配', target: '调度中心', carry: '三明二钢 → 福州的待指派公路运输计划和闽A·3K217' },
      },
    ],
    abilities: ['生成派车方案', '司机与车辆评估', '回程货源推荐'],
    example: '把三明二钢回福州的运输计划匹配给闽A·3K217',
    detail: homeSceneDetails.dispatch,
  },
  {
    id: 'tracking', name: 'AI 履约', image: trackingImg, tint: '#EAF7EE',
    usage: '累计跟踪 9.8 万单',
    slogan: '拉了多少、会不会晚，提前知道',
    values: [
      {
        kind: 'loss', label: '大单按期拉完', gain: '提前 6 天预警',
        doc: '托运单 · 运输中',
        lines: [
          { icon: 'party', text: '永盛煤业 · 原煤 4 万吨' },
          { icon: 'route', text: '龙岩矿区 → 永安水泥厂' },
          { icon: 'metric', text: '剩 6 天，预计 4,500 吨拉不完' },
        ],
        reason: '平时只看到有车在拉，没人按剩余量和截止日倒算，发现时已来不及加车',
        ai: 'AI 每天按发运速度倒算交期，落后就提醒，并排好补运方案',
        action: { text: '看补运方案', page: 'waybillDetail' },
      },
    ],
    abilities: ['托运单履约分析', '联运衔接研判', '预计晚到提醒'],
    example: '华盛这批原煤能按期拉完吗',
    detail: homeSceneDetails.tracking,
  },
  {
    id: 'risk', name: 'AI 风控', image: riskImg, tint: '#FFEFEF',
    usage: '累计核查 15.4 万条异常',
    slogan: '在途风险早发现，高危报警不漏掉',
    values: [
      {
        kind: 'loss', label: '高危报警不漏', gain: '418 条筛出 12 条',
        doc: '运输任务 · 运输中',
        lines: [
          { icon: 'party', text: '闽A·5H088 · 李师傅' },
          { icon: 'route', text: '近 7 天在途报警 418 条' },
          { icon: 'metric', text: '凌晨连续行驶 5 小时 20 分' },
        ],
        reason: '报警太多调度看不过来，疲劳驾驶、持续超速混在正常短停里没人处理',
        ai: 'AI 按风险分级，高危报警当场推给调度并标明原因',
        action: { text: '看高危报警', target: '运输任务轨迹', carry: '近 7 天 12 条高危报警及对应车辆' },
      },
    ],
    abilities: ['在途风险研判', '路耗超损核查', '反复异常司机提醒'],
    example: '闽A·6M550 凌晨这次停车是怎么回事',
    detail: homeSceneDetails.risk,
  },
  {
    id: 'settlement', name: 'AI 结算', image: settlementImg, tint: '#F2EEFF',
    usage: '累计对账 126 万行',
    slogan: '出单、对账、导出、查回款一条线',
    values: [
      {
        kind: 'cash', label: '对账不卡开票', gain: '当天就能开票',
        doc: '运单 · 结算中',
        lines: [
          { icon: 'party', text: '山西物产 · 286 车、64 万元' },
          { icon: 'route', text: '对方对账表差 3,200 元没对平' },
          { icon: 'metric', text: '已经卡了 4 天没开票' },
        ],
        reason: '对方的表列名和系统对不上，只能一行行用眼睛对，差几百块也找不出是哪车',
        ai: '传对账表，AI 逐车对齐，差在哪车、什么原因一次列清',
        action: { text: '去对账', page: 'transportSettlement' },
      },
    ],
    abilities: ['生成结算单', '智能逐车对账', '按客户格式导出'],
    example: '核对山西物产 11 月对账表',
    detail: homeSceneDetails.settlement,
  },
  {
    id: 'business', name: 'AI 经营', image: businessImg, tint: '#FFF7E3',
    usage: '累计出报告 3.6 万份',
    slogan: '钱赚在哪、漏在哪，老板一眼看清',
    values: [
      {
        kind: 'see', label: '毛利掉在哪', gain: '定位 3.4 万漏损',
        doc: '运单 · 已完成',
        lines: [
          { icon: 'party', text: '三明—福州线 · 本月 180 张运单' },
          { icon: 'route', text: '毛利率降了 6.5 个点' },
          { icon: 'metric', text: '少赚 3.4 万元' },
        ],
        reason: '车没少跑钱却少了，总表只看得到总数，看不出钱多花在哪',
        ai: 'AI 追到 26 张在三明二钢压车超 12 小时的运单',
        action: { text: '看毛利归因', target: '经营分析报告', carry: '三明—福州线本月毛利变化及相关运单' },
      },
    ],
    abilities: ['经营早报与预警', '月度经营报告', '毛利变化归因'],
    example: '三明—福州线这个月毛利为什么降了',
    detail: homeSceneDetails.business,
  },
  {
    id: 'qa', name: 'AI 智搜', image: qaImg, tint: '#EEF2F8',
    usage: '累计检索 52 万次',
    slogan: '单据数据随口查，规则操作随时问',
    values: [
      {
        kind: 'labor', label: '进度一问就清', gain: '一句话拿到进度',
        doc: '托运单 · 运输中',
        lines: [
          { icon: 'party', text: '龙麟建材 · 熟料 8,000 吨' },
          { icon: 'route', text: '永安厂 → 福州港' },
          { icon: 'metric', text: '下挂 152 张运单，分在 3 个页面' },
        ],
        reason: '已拉吨数、在途车辆、交期分散在不同页面，查一次总进度要反复切页凑数',
        ai: '问一句，AI 把已拉吨数、在途车和交期一次答全',
        action: { text: '问问这单进度', target: 'AI 对话', carry: '' },
      },
    ],
    abilities: ['查单据与进度', '发图找运单', '问规则与操作'],
    example: '龙麟建材这批熟料拉了多少吨、路上还有几车',
    detail: homeSceneDetails.qa,
  },
]
