// AI 结算首页演示卡数据：按用户提供的结算卡设计图（2026-12-11）整理。
// 左侧账单沿用已转录的物流运输对账单（evidence-card-data.js）；右侧系统运单价与差异为原型示例，不代表真实核对结果。
import { invoice, totalCents, money } from './evidence-card-data.js'

export { money }
export const bill = {
  title: '物流运输对账单（1月-3月）',
  carrier: invoice.carrier,
  shipper: invoice.shipper,
  previewRows: invoice.rows.slice(0, 5),
  rowCount: invoice.rows.length,
  totalAmount: money(totalCents / 100),
}

// 底部三个能力页签切换右侧结果；首个页签对应设计图原样内容
export const modes = [
  {
    id: 'recon', name: '智能对账', icon: 'scale',
    title: 'AI 对账结果', badge: `${invoice.rows.length} 条运单已核对`,
    metrics: [
      { label: '核对运单', value: 24, unit: '条', tone: 'blue', icon: 'doc' },
      { label: '一致运单', value: 22, unit: '条', tone: 'blue', icon: 'check' },
      { label: '差异运单', value: 2, unit: '条', tone: 'orange', icon: 'warn' },
    ],
    tableTitle: '差异明细',
    columns: ['序号', '车牌号', '对账项目', '客户账单', '系统运单', '差额'],
    rows: [
      ['1', '桂AZ9719', '单价', '195 元/吨', '190 元/吨', '+5 元/吨'],
      ['2', '桂R52068', '运费', '2,651.20 元', '2,560.00 元', '+91.20 元'],
    ],
    advice: '发现 2 条运单存在计费差异，主要为运费单价不一致，建议核实计价依据（如运输路线、合同单价或计费规则）。',
  },
  {
    id: 'statement', name: '结算出单', icon: 'doc',
    title: 'AI 结算单', badge: '按客户分组生成',
    metrics: [
      { label: '结算运单', value: 24, unit: '条', tone: 'blue', icon: 'doc' },
      { label: '结算单', value: 2, unit: '张', tone: 'blue', icon: 'check' },
      { label: '待确认', value: 1, unit: '张', tone: 'orange', icon: 'warn' },
    ],
    tableTitle: '结算单草稿',
    columns: ['序号', '结算对象', '结算周期', '运单数', '结算金额', '状态'],
    rows: [
      ['1', '崇左广林迪芬', '1月-3月', '22 条', '90,386.50 元', '可出单'],
      ['2', '崇左广林迪芬', '1月-3月', '2 条', '9,955.90 元', '待确认差异'],
    ],
    advice: '22 条一致运单已生成结算单草稿，可直接导出；2 条差异运单单独成单，核实差异后再出单。',
  },
  {
    id: 'payment', name: '回款查询', icon: 'cash',
    title: 'AI 回款查询', badge: '截至 12 月 11 日',
    metrics: [
      { label: '应收金额', value: '10.03', unit: '万元', tone: 'blue', icon: 'doc' },
      { label: '已回款', value: '7.50', unit: '万元', tone: 'blue', icon: 'check' },
      { label: '逾期未回', value: '1.20', unit: '万元', tone: 'orange', icon: 'warn' },
    ],
    tableTitle: '待回款明细',
    columns: ['序号', '结算单', '结算对象', '应收金额', '到期日', '逾期'],
    rows: [
      ['1', 'JS202601', '崇左广林迪芬', '12,000.00 元', '2026-11-30', '11 天'],
      ['2', 'JS202602', '崇左广林迪芬', '13,342.40 元', '2026-12-31', '—'],
    ],
    advice: '1 张结算单已逾期 11 天未回款，建议今天联系客户财务确认付款计划。',
  },
]

export function settlementExperienceText() {
  return `帮我核对这份${invoice.title}，和系统运单逐条比对，找出单价、运费不一致的记录并给出处理建议。\n${invoice.columns.join('｜')}\n${invoice.rows.map(row => row.map(value => value ?? '/').join('｜')).join('\n')}`
}
