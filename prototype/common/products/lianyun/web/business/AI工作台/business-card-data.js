// AI 经营首页演示卡数据：按用户提供的经营卡设计图（2026-12-11）整理。
// 收入取自已转录的物流运输对账单（evidence-card-data.js）；成本拆分为原型示例，不代表真实经营数据。
// 所有占比、毛利、毛利率都由收入和成本现场计算，保证卡片上各处数字互相对得上。
import { invoice } from './evidence-card-data.js'

const sum = list => Math.round(list.reduce((total, value) => total + value * 100, 0)) / 100
export const money = value => Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const percent = (part, whole) => `${(part / whole * 100).toFixed(2)}%`

const costColors = ['#3a7bf6', '#4fd8c4', '#f7b84b']
const monthColors = ['#3a7bf6', '#4fd8c4', '#f7b84b']

// 单笔、线路、客户三种口径共用：收入 + 三项成本 → 表格、指标、成本构成
function ledger({ revenue, costs }) {
  const cost = sum(costs.map(item => item.amount))
  const profit = sum([revenue, -cost])
  return {
    revenue, cost, profit,
    metrics: [
      { label: '运输收入', value: money(revenue), unit: '元', icon: 'coins' },
      { label: '运输成本', value: money(cost), unit: '元', icon: 'wallet' },
      { label: '运输毛利', value: money(profit), unit: '元', icon: 'pie' },
      { label: '毛利率', value: percent(profit, revenue), unit: '', icon: 'trend' },
    ],
    table: {
      columns: ['经营项目', '金额（元）', '占收入比'],
      rows: [
        { kind: 'revenue', cells: ['运输收入', money(revenue), '—'] },
        { kind: 'cost', cells: ['运输成本', money(cost), percent(cost, revenue)] },
        ...costs.map(item => ({ kind: 'sub', cells: [item.name, money(item.amount), percent(item.amount, revenue)] })),
        { kind: 'profit', cells: ['运输毛利', money(profit), percent(profit, revenue)] },
      ],
    },
    // 成本构成图按占运输成本的比例画，和左表“占收入比”是两个口径
    composition: {
      title: '运输成本构成', centerLabel: '运输总成本', centerValue: `¥${Math.round(cost).toLocaleString('en-US')}`,
      items: costs.map((item, index) => ({ name: item.name, amount: money(item.amount), share: item.amount / cost, shareText: `占成本 ${percent(item.amount, cost)}`, color: costColors[index] })),
    },
  }
}

const trip = invoice.rows[0] // 第 1 行：2026-01-09 崇左—贵港港南区 桂RD2168 胶合板 34.08 吨 2,556.00 元
const single = ledger({ revenue: trip[9], costs: [{ name: '承运费用', amount: 2200 }, { name: '装卸费用', amount: 120 }, { name: '其他费用', amount: 80 }] })

const routeRows = invoice.rows.filter(row => row[2].startsWith('崇左—贵港'))
const route = ledger({ revenue: sum(routeRows.map(row => row[9])), costs: [{ name: '承运费用', amount: 21400 }, { name: '装卸费用', amount: 1350 }, { name: '其他费用', amount: 950 }] })
const routeTons = sum(routeRows.map(row => row[7]))

const customer = ledger({ revenue: sum(invoice.rows.map(row => row[9])), costs: [{ name: '承运费用', amount: 84600 }, { name: '装卸费用', amount: 3900 }, { name: '其他费用', amount: 2700 }] })

// 毛利分析：按月拆客户毛利，三个月毛利合计等于客户口径毛利
const monthProfit = { '2026-01': 1280, '2026-02': 96, '2026-03': 7766.4 }
const months = Object.entries(monthProfit).map(([month, profit]) => {
  const revenue = sum(invoice.rows.filter(row => row[1].startsWith(month)).map(row => row[9]))
  return { name: `${Number(month.slice(5))}月`, revenue, profit, count: invoice.rows.filter(row => row[1].startsWith(month)).length }
})
const monthTotal = sum(months.map(item => item.profit))
if (Math.abs(monthTotal - customer.profit) > 0.001) throw new Error('月度毛利合计与客户毛利不一致')

export const modes = [
  {
    id: 'single', name: '单笔经营', icon: 'truck',
    subject: { title: '运输业务', status: '已完成', lines: [
      { icon: 'building', text: invoice.shipper },
      { icon: 'cargo', text: `${trip[4]} ${trip[7]} 吨`, extra: '崇左 → 贵港港南区' },
      { icon: 'calendar', text: `运输日期：${trip[1]}` },
    ] },
    ...single,
    insights: [
      { tone: 'good', title: '成本结构稳定', text: `承运费用 ${money(2200)} 元，占运输成本 ${percent(2200, single.cost)}，为主要成本项。` },
      { tone: 'warn', title: '毛利率偏低', text: `本单毛利率 ${percent(single.profit, single.revenue)}，低于同线路均值（${percent(route.profit, route.revenue)}），建议核查承运价格或优化运力。` },
    ],
  },
  {
    id: 'route', name: '线路经营', icon: 'route',
    subject: { title: '线路业务', status: '1月-3月', lines: [
      { icon: 'route', text: '崇左 → 贵港（含贵港港南区）' },
      { icon: 'cargo', text: `胶合板 ${money(routeTons)} 吨`, extra: `${routeRows.length} 趟` },
      { icon: 'calendar', text: '统计周期：2026-01-01 至 2026-03-31' },
    ] },
    ...route,
    insights: [
      { tone: 'good', title: '线路毛利稳定', text: `${routeRows.length} 趟平均每趟毛利 ${money(route.profit / routeRows.length)} 元，毛利率 ${percent(route.profit, route.revenue)}。` },
      { tone: 'warn', title: '单趟收入偏低', text: `本线路 8 趟按 75 元/吨结算，单趟收入约 2,500 元，装卸和其他费用占比偏高，可考虑拼单提高单趟货量。` },
    ],
  },
  {
    id: 'customer', name: '客户经营', icon: 'users',
    subject: { title: '客户业务', status: '合作中', lines: [
      { icon: 'building', text: invoice.shipper },
      { icon: 'cargo', text: `运输 ${invoice.rows.length} 单`, extra: '陆运 19 单 · 海运 5 单' },
      { icon: 'calendar', text: '统计周期：2026-01-01 至 2026-03-31' },
    ] },
    ...customer,
    insights: [
      { tone: 'good', title: '客户整体盈利', text: `三个月毛利 ${money(customer.profit)} 元，毛利率 ${percent(customer.profit, customer.revenue)}。` },
      { tone: 'warn', title: '线路毛利差异大', text: `崇左 → 贵港线路毛利率 ${percent(route.profit, route.revenue)}，低于客户整体水平，建议在下次报价时重新核算该线路运价。` },
    ],
  },
  {
    id: 'profit', name: '毛利分析', icon: 'bars',
    subject: { title: '毛利趋势', status: '按月', lines: [
      { icon: 'building', text: invoice.shipper },
      { icon: 'cargo', text: `运输收入 ${money(customer.revenue)} 元`, extra: `毛利 ${money(customer.profit)} 元` },
      { icon: 'calendar', text: '统计周期：2026-01-01 至 2026-03-31' },
    ] },
    metrics: customer.metrics,
    table: {
      columns: ['月份', '运输收入（元）', '毛利（元）', '毛利率'],
      rows: [
        ...months.map(item => ({ kind: 'sub', cells: [`${item.name}（${item.count} 单）`, money(item.revenue), money(item.profit), percent(item.profit, item.revenue)] })),
        { kind: 'profit', cells: ['合计', money(customer.revenue), money(customer.profit), percent(customer.profit, customer.revenue)] },
      ],
    },
    composition: {
      title: '毛利月度构成', centerLabel: '三个月毛利', centerValue: `¥${Math.round(customer.profit).toLocaleString('en-US')}`,
      items: months.map((item, index) => ({ name: item.name, amount: money(item.profit), share: item.profit / customer.profit, shareText: `占毛利 ${percent(item.profit, customer.profit)}`, color: monthColors[index] })),
    },
    insights: [
      { tone: 'good', title: '3月毛利率最高', text: `3月 ${months[2].count} 单，毛利率 ${percent(months[2].profit, months[2].revenue)}，海运订单集中，带动整体毛利上升。` },
      { tone: 'warn', title: '2月业务量偏少', text: `2月仅 ${months[1].count} 单，毛利 ${money(months[1].profit)} 元，建议提前确认春节前后的用车计划。` },
    ],
  },
]

export function businessExperienceText() {
  return `帮我分析这笔运输业务的经营情况：${invoice.shipper}，${trip[1]}，${trip[2]}，${trip[3]}，${trip[4]} ${trip[7]} 吨，运输收入 ${money(single.revenue)} 元，承运费用 2,200.00 元、装卸费用 120.00 元、其他费用 80.00 元。算出毛利和毛利率，并和同线路对比。`
}
