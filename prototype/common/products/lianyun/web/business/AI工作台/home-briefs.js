export const managementTransport = [
  { label: '计划签收', value: '4,000 吨' },
  { label: '实际签收', value: '3,820 吨' },
  { label: '计划完成率', value: '95.5%' },
  { label: '准时率', value: '94%' },
]

export const managementBrief = {
  summary: '昨日签收量比上周同日多 6%，仍比计划少 180 吨。',
  arrivals: '昨日应到 50 票，47 票准时签收，2 票晚到，1 票截至昨晚仍在途。准时率较上周同日下降 2 个百分点。',
  changes: [
    { panel: 'margin', title: '三明—福州线，每 100 元运费收入比上月同期少赚 1.2 元毛利',
      detail: '本月截至昨日，线路毛利率为 13.0%，有 26 票产生卸货等候费。',
      action: '分析这条线的毛利变化' },
    { panel: 'cash', title: '华盛矿业这批业务，预计提前 15 天支付下游运费',
      detail: '上期 42 票运单，11 月 25 日应付晋通运输 18 万元，华盛矿业的 24 万元预计 12 月 10 日到账。',
      action: '测算这批业务要垫多少钱' },
  ],
  priority: { panel: 'capacity', title: '华盛矿业还剩 2,800 吨，已排班次预计只能运 2,000 吨',
    detail: '本月约定运输 10,000 吨，已签收 7,200 吨。要按约交完，还需补上 800 吨运力。',
    action: '测算补齐 800 吨需要多少车次' },
}

const summaries = {
  '经营负责人': managementBrief.summary,
  '调度员':'华盛今天有两趟装货计划，按当前排班都赶不上预约时间。',
  '结算人员':'川南商贸本期 18 票已到对账日，华盛上期承运款本周到期。'
}

const sections = {
  '经营负责人': [
    ['昨日运输', managementTransport.map(item => item.label + ' ' + item.value).join(' · ') + '。' + managementBrief.arrivals],
    ...managementBrief.changes.map(item => [item.title, item.detail]),
    ['今日优先跟进 · 华盛矿业', managementBrief.priority.detail + ' 按每车净载 32 吨估算，需要增加 25 个车次。'],
  ],
  '调度员': [
    ['HS-6031', '上一趟预计 10:00 卸完，下一趟预约 09:30。可优先核实空车 A17，预计 09:10 到场。'],
    ['HS-6032', '上一趟预计 11:00 卸完，下一趟预约 10:30。可用车最早 10:50 到场，建议与现场确认能否调整至 11:00。']
  ],
  '结算人员': [
    ['川南本期对账', '11 月上半月共 18 票，应收 46,500 元。11 月 20 日已到对账日；下游应付 31,000 元尚未到结算日。'],
    ['华盛上期收付', '42 票已出账，应收 240,000 元尚无收款标记。应付 180,000 元将于 11 月 25 日到期，宜先核实上游回款安排。']
  ]
}
const generated = Date.parse('2026-11-22T07:30:00+08:00')
export const homeBriefs = Object.entries(summaries).map(([role, summary]) => ({
  role, summary, id: 'home-brief-20261122-' + role, resultType: 'brief', resultLabel: '工作早报',
  title: '11 月 22 日工作早报 · ' + role, date: '2026 年 11 月 22 日', generatedAt: '07:30',
  startedAt: generated, completedAt: generated, status: 'completed', files: [],
  sections: sections[role].map(([title, text]) => ({title, text}))
}))
