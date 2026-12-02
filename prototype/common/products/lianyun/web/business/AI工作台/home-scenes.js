// 至小简 AI 工作台首页：7 个业务场景 + AI 智搜
// 口径：discussions/common/products/lianyun/2026-11-26_至小简AI助手评审/07_五大能力五级思维导图.md
// 设计稿：design/common/products/lianyun/web/2026-12-01-至小简AI工作台场景首页设计稿/场景首页-codex-v4.png
// 使用量（usage）为原型示例数字，上线前需与研发确认统计口径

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
      { kind: 'labor', label: '省人工', text: '**1.5 小时 → 5 分钟**出报价草稿' },
      { kind: 'earn', label: '多挣钱', text: '算清分段毛利，不接亏本单' },
    ],
    abilities: ['生成报价草稿', '报价毛利测算', '多家智能比价'],
    example: '给今晚截止的 5 票货出报价草稿',
    detail: homeSceneDetails.quote,
  },
  {
    id: 'order', name: 'AI 建单', image: orderImg, tint: '#EAF2FF',
    usage: '累计建单 38.6 万单',
    slogan: '微信、表格、照片扔进来，单据就录好',
    values: [
      { kind: 'labor', label: '省人工', text: '**20 分钟 → 3 分钟**' },
      { kind: 'error', label: '少出错', text: '自动标缺漏，少退单重改' },
    ],
    abilities: ['建托运单', '建运输计划', { name: '识别磅单箱号', badge: '新' }],
    example: '把这张发货表建成托运单',
    detail: {
      values: [
        { kind: 'labor', label: '省人工', text: '**20 分钟 → 3 分钟** 录一票托运单' },
        { kind: 'error', label: '少出错', text: '自动标缺漏，少退单重改' },
        { kind: 'template', label: '免改模板', text: '车队原表直接补录，不用重调格式' },
      ],
      intro: '微信里的发货要求、订舱单、已确认的报价，AI 读成托运单和联运主子计划草稿，核对后就能发。车队的线下运输表不用改模板直接补录，导表报错时自动转过来。司机拍的磅单和箱号自动读数回填。',
      roles: ['货主', '货代', '承运商', '调度', '跟单', '运单经办'],
      abilities: [
        {
          id: 'waybill',
          type: '智办',
          name: '建托运单',
          summary: '微信里的话、截图或发货表，直接转成托运单',
          before: '照着聊天记录和表格逐个手敲装卸点，敲错地址或规格就被退回重改',
          nowHeadline: '20 分钟 → 3 分钟',
          nowSub: '核对一下就能发，也少填错重改',
          steps: [
            '发微信文字、截图或表格',
            'AI 读出货品、吨数、装卸点',
            '生成托运单草稿，标出缺漏',
            '你核对后发布',
          ],
          businessCase: '你上月手工录了 **60 票** 托运单、敲了 **480 个** 装卸点，其中 **4 票** 因填错撤回重改过',
          example: '把这张发货表建成托运单',
        },
        {
          id: 'plan',
          type: '智办',
          name: '建运输计划',
          summary: '微信发来的需求、订舱单或已确认报价，直接转成计划',
          before: '报价确认完，还得把路线、中转港站和好几段子计划重新手动敲进系统，多式联运拆段最容易漏',
          nowHeadline: '40 分钟 → 5 分钟',
          nowSub: '路线和中转点自动带进去，核对完就能保存',
          steps: [
            '选已确认报价或传需求表、订舱单',
            'AI 拆出公铁水执行段和中转点',
            '生成主计划和子计划草稿',
            '你核对后保存',
          ],
          businessCase: '你上月手动拆录了 **27 个** 多式联运子计划；手头还有 **3 份** 刚确认的报价待转成运输计划',
          example: '把华盛刚确认的报价转成运输计划',
        },
        {
          id: 'weighbridge',
          type: '智办',
          name: '识别磅单箱号',
          badge: '新',
          summary: '磅单、箱号拍照传上来，自动读数填进任务',
          before: '每天几百张磅单和箱号照片，一张张放大看图手敲净重和箱号，抄错一个数月底就对不上账',
          nowHeadline: '520 张只核 12 张',
          nowSub: '只看字迹模糊或吨数异常的单子，省事又少抄错',
          steps: [
            '司机拍磅单或箱号上传',
            'AI 读出毛皮净重、箱号和时间',
            '自动写进对应运输任务',
            '你只核对标出的异常单',
          ],
          businessCase: '你们上月手动看图录了 **1,200 多张** 磅单，改过 **7 次** 抄错的净重和箱号；今天新传上来 **38 张** 还没录',
          example: '识别今天新传的 38 张磅单',
        },
        {
          id: 'supplement',
          type: '智办',
          name: '运单补录',
          summary: '车队发来的线下运输表，不用改模板直接补录，导表报错时也能直接转过来',
          before: '各家车队的运输表格式五花八门，往系统导入模板里硬套，表头稍不对就报错打回，得反复改表重传',
          nowHeadline: '1 天半 → 15 分钟',
          nowSub: '补录 186 车，原表直接读，不再反复改表重传',
          steps: [
            '上传车队原始 Excel 运输表',
            'AI 识别车牌、吨数、装卸时间',
            '自动匹配对应计划和任务',
            '预填到批量补录页，你核对提交',
          ],
          businessCase: '你本月手动整理导表 **6 次**（共补录 **410 车**），其中 **2 次** 因模板格式对不上报错，退回重改了 **14 行**',
          example: '把车队这份运输表补录进系统',
        },
      ],
    },
  },
  {
    id: 'dispatch', name: 'AI 调度', image: dispatchImg, tint: '#E8F8F7',
    usage: '累计排车 21.3 万车次',
    slogan: '自有车外协车一起排，少空跑不误期',
    values: [
      { kind: 'labor', label: '省人工', text: '**1 小时 → 10 分钟**排好明天的车' },
      { kind: 'earn', label: '多挣钱', text: '回程配货，少空跑一趟省约 **1,500 元**' },
    ],
    abilities: ['生成派车方案', '车队与司机评估', '回程货源推荐'],
    example: '用返程车先排明天的车',
    detail: homeSceneDetails.dispatch,
  },
  {
    id: 'tracking', name: 'AI 履约', image: trackingImg, tint: '#EAF7EE',
    usage: '累计跟踪 9.8 万单',
    slogan: '拉了多少、会不会晚，提前知道',
    values: [
      { kind: 'loss', label: '少亏钱', text: '提前**一两天**看出赶不上船期' },
      { kind: 'labor', label: '省人工', text: '有变化才提醒，不用天天刷' },
    ],
    abilities: ['托运单履约分析', '联运衔接研判', '预计晚到提醒'],
    example: '华盛这批原煤能按期拉完吗',
    detail: homeSceneDetails.tracking,
  },
  {
    id: 'risk', name: 'AI 风控', image: riskImg, tint: '#FFEFEF',
    usage: '累计核查 15.4 万条异常',
    slogan: '先查清异常原因，扣款拿得出凭证',
    values: [
      { kind: 'loss', label: '少亏钱', text: '超损扣款有凭证可谈' },
      { kind: 'labor', label: '省人工', text: '自动归集证据，少人工核查' },
    ],
    abilities: ['在途风险研判', '路耗超损核查', '反复异常车队提醒'],
    example: 'YD-6033 超损 0.7 吨，查查原因',
    detail: homeSceneDetails.risk,
  },
  {
    id: 'settlement', name: 'AI 结算', image: settlementImg, tint: '#F2EEFF',
    usage: '累计对账 126 万行',
    slogan: '出单、对账、导出、查回款一条线',
    values: [
      { kind: 'labor', label: '省人工', text: '286 行对账 **1 分钟**' },
      { kind: 'cash', label: '早回款', text: '差异逐车标清，不卡当月开票' },
    ],
    abilities: ['生成结算单', '智能逐车对账', '按客户格式导出'],
    example: '核对山西物产 11 月对账单',
    detail: homeSceneDetails.settlement,
  },
  {
    id: 'business', name: 'AI 经营', image: businessImg, tint: '#FFF7E3',
    usage: '累计出报告 3.6 万份',
    slogan: '钱赚在哪、漏在哪，老板一眼看清',
    values: [
      { kind: 'see', label: '看得清', text: '哪台车亏、哪条线掉毛利' },
      { kind: 'trace', label: '追得到', text: '毛利下滑查到具体运单' },
    ],
    abilities: ['经营早报与预警', '月度经营报告', '毛利变化归因'],
    example: '出一份 11 月经营分析报告',
    detail: homeSceneDetails.business,
  },
  {
    id: 'qa', name: 'AI 智搜', image: qaImg, tint: '#EEF2F8',
    usage: '累计检索 52 万次',
    slogan: '单据数据随口查，规则操作随时问',
    values: [
      { kind: 'labor', label: '省时间', text: '不用翻系统、不用等回复' },
      { kind: 'learn', label: '好上手', text: '新人也能照规矩办' },
    ],
    abilities: ['查单据与进度', '查历史成交价', '问规则与操作'],
    example: '查华盛这批货拉了多少吨、几家报了价',
    detail: homeSceneDetails.qa,
  },
]
