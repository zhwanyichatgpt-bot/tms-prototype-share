/**
 * 流程配置台 · 配置数据与画布算法。
 * 依据 .archify/flow-console-20261126-111131/flow-console.html（2026-11-26 基准）抽取，
 * 只做原型验证用的本地 Mock 规则，不接后端。
 * 文本沿用原 HTML 原有表述，不新增业务。
 */

export const APPS = [
  '托运单管理', '公路运输计划', '散杂货调度（公路）', '运输任务', '运单中心',
  '结算审核', '运输结算', '报关', '清关', '报检', '仓储', '扫码接单',
]

export const APP_DEFS = {
  托运单管理: [['托运企业', true], ['货主联系人', false], ['报价/运价', false], ['装卸地址', true], ['货品', true]],
  '公路运输计划': [['托运企业', true], ['运输类型', true], ['装卸时间', true], ['计费信息', false], ['是否拼车', false]],
  '散杂货调度（公路）': [['调度方式', true], ['配载', true], ['承运时间', true], ['计费规则', true], ['承接方类型', true]],
  运输任务: [['任务号', true], ['计划关联', true], ['承运方', true], ['车辆', true], ['司机', true], ['车牌', true]],
  运单中心: [['运单号', true], ['费用', false], ['结算进度', false]],
  结算审核: [['单据复核', true], ['费用复核', true]],
  运输结算: [['结算对象（托运方/承运商/司机）', true], ['结算周期', false], ['开票', false], ['核算金额', false]],
}

export const COMBOS = [
  { key: 'turn', turn: true, label: '委外承运商' },
  { key: 'internal', internal: true, label: '内部调度' },
  { key: 'driver', driver: true, label: '指派司机' },
  { key: 'ti', turn: true, internal: true, label: '委外承运商 + 内部调度' },
  { key: 'td', turn: true, driver: true, label: '委外承运商 + 指派司机' },
  { key: 'id', internal: true, driver: true, label: '内部调度 + 指派司机' },
  { key: 'all', turn: true, internal: true, driver: true, label: '委外承运商 + 内部调度 + 指派司机' },
]

export const TEMPLATES = []
{
  let n = 0
  COMBOS.forEach(combo => {
    [true, false].forEach(have => {
      n++
      const id = 'T' + String(n).padStart(2, '0')
      TEMPLATES.push({
        id,
        hasConsign: have,
        turn: !!combo.turn,
        internal: !!combo.internal,
        driver: !!combo.driver,
        ar: have,
        carrier: !!combo.turn,
        apd: !!combo.driver,
        none: !have && !combo.turn && !combo.driver,
        label: combo.label,
        comboKey: combo.key,
      })
    })
  })
}

export const NODE_W = 190
export const NODE_H = 76
/* 内层绘图空间：比 1280×800 视口下的可视区更大，右侧和下方保留可拖动放置节点的区域 */
export const BOARD_W = 1800
export const BOARD_H = 1100

/* 默认画布坐标（自动排列与新增节点落位依据） */
export const POS = {
  consign: [30, 40], plan: [230, 40], dispatch: [430, 40],
  turn: [430, 180], internal: [640, 180], driver: [850, 180],
  task: [640, 320], load: [850, 320], unload: [850, 460],
  waybill: [850, 600], review: [1050, 600], settle: [1250, 600],
}

export const TYPE_BY_ID = {
  consign: 'form', plan: 'form', dispatch: 'app', turn: 'branch', internal: 'branch', driver: 'branch',
  task: 'app', load: 'action', load2: 'action', unload: 'action', unload2: 'action',
  putin: 'action', takeout: 'action', waybill: 'app', review: 'app', settle: 'app',
}

export const NODE_LIB = [
  { group: '表单型', items: [
    { name: '创建计划', app: '公路运输计划', type: 'form' },
    { name: '托运单创建', app: '托运单管理', type: 'form' },
    { name: '结算单', app: '运输结算', type: 'form' },
  ] },
  { group: '应用型（可扩展）', items: [
    { name: '调度中心', app: '散杂货调度（公路）', type: 'app' },
    { name: '扫码接单', app: '扫码接单', type: 'app' },
    { name: '运输任务', app: '运输任务', type: 'app' },
    { name: '运单中心', app: '运单中心', type: 'app' },
    { name: '运输结算', app: '运输结算', type: 'app' },
    { name: '运输复核', app: '结算审核', type: 'app' },
    { name: '报关', app: '报关', type: 'app' },
    { name: '清关', app: '清关', type: 'app' },
    { name: '报检', app: '报检', type: 'app' },
    { name: '仓储', app: '仓储', type: 'app' },
  ] },
  { group: '操作型', items: [
    { name: '装货', app: '运输任务', type: 'action' },
    { name: '卸货', app: '运输任务', type: 'action' },
  ] },
  { group: '承接方式', items: [
    { name: '委外承运商', app: '运输任务', type: 'branch' },
    { name: '内部调度', app: '运输任务', type: 'branch' },
    { name: '指派司机', app: '运输任务', type: 'branch' },
  ] },
]

export const DISPATCH_MODES = [
  { key: 'turn', label: '委外承运商', next: '生成运输任务，再装货' },
  { key: 'internal', label: '内部调度', next: '生成运输任务，再装货' },
  { key: 'driver', label: '指派司机', next: '直接装货，跳过运输任务' },
]

export const fieldsFor = app => (APP_DEFS[app] || []).map(([name, req]) => ({ name, req, on: true, alias: '' }))

/* ---------- 应用型节点的功能 / 操作 / 列表 / 规则（原 HTML 规则表） ---------- */
export function appFeats(app = '') {
  if (app.includes('调度')) return ['公路模式', '水路模式', '调度指派', '调度记录']
  if (app.includes('运输任务')) return ['任务列表', '任务指派', '暂停/详情']
  if (app.includes('运单')) return ['运单列表', '运单补录', '结算进度']
  if (app.includes('结算')) return ['应收结算', '应付结算', '对账', '开票']
  if (app.includes('审核')) return ['单据复核', '费用复核']
  if (app.includes('报关')) return ['报关单', '报关进度', '随附单证']
  if (app.includes('清关')) return ['清关单', '查验', '放行']
  if (app.includes('报检')) return ['报检单', '检验结果']
  if (app.includes('仓储')) return ['入库', '出库', '库存']
  if (app.includes('托运')) return ['托运订单', '托运单列表', '报价审核']
  return ['基础功能']
}
export function appOps(app = '') {
  if (app.includes('调度')) return ['指派', '改派', '作废', '导出']
  if (app.includes('运输任务')) return ['指派', '暂停', '详情']
  if (app.includes('结算')) return ['生成结算单', '审核', '打款']
  if (app.includes('审核')) return ['通过', '驳回']
  if (app.includes('报关')) return ['提交报关', '上传单证', '查询状态']
  if (app.includes('清关')) return ['提交清关', '查验', '放行']
  return ['查看', '导出']
}
export function appCols(app = '') {
  if (app.includes('调度')) return ['计划号', '路线', '承运方', '状态']
  if (app.includes('运输任务')) return ['任务号', '计划', '车辆', '司机', '状态']
  if (app.includes('结算')) return ['结算单号', '对象', '金额', '状态']
  if (app.includes('审核')) return ['单据号', '类型', '状态']
  return ['编号', '状态']
}
export function appRules(app = '') {
  if (app.includes('调度')) return ['派单规则', '司机计费规则', '分段计费']
  if (app.includes('结算')) return ['结算对象勾选（托运方/承运商/司机）', '计费规则', '开票规则']
  if (app.includes('报关') || app.includes('清关')) return ['单证规则', '时限', '费用']
  return ['状态流', '通知']
}
export const APP_UI = {
  运输结算: { modules: ['与托运企业结算', '与承运商结算', '与司机结算'], ops: ['生成结算单', '审核', '打款'], cols: null, rules: null },
}

/* ---------- 计划字段设计器（原 HTML PC_* 数据） ---------- */
export const PC_CTRLS = ['文本', '多行文本', '下拉', '日期', '日期时间', '金额', '数值', '开关', '明细表']
export const pcF = (name, ctrl, options, req) => ({ name, ctrl, options: options || null, on: true, req: !!req, alias: '' })
export const PC_DEFS = {
  ordinary: [
    pcF('托运企业', '文本', null, true), pcF('运输类型', '下拉', ['整车', '散货'], true),
    pcF('装货地址', '文本', null, true), pcF('装货时间', '日期时间', null, true),
    pcF('卸货地址', '文本', null, true), pcF('卸货时间', '日期时间', null, false),
    pcF('是否拼车', '开关', null, false), pcF('计费方式', '下拉', ['单位计费', '整趟定价', '模板计费'], false),
    pcF('货品明细', '明细表', null, true),
  ],
  multi: [
    pcF('托运企业', '文本', null, true), pcF('装卸点（多段）', '明细表', null, true),
    pcF('分段货品', '明细表', null, false), pcF('分段计费', '下拉', ['按段单位计费', '整趟定价'], false),
    pcF('是否拼车', '开关', null, false),
  ],
  container: [
    pcF('托运企业', '文本', null, true), pcF('箱号', '文本', null, true),
    pcF('箱型尺寸', '下拉', ['20GP', '40GP', '40HQ', '45HQ'], true),
    pcF('提箱地点', '文本', null, false), pcF('还箱地点', '文本', null, false),
    pcF('提箱时间', '日期时间', null, false), pcF('还箱时间', '日期时间', null, false),
    pcF('货品明细', '明细表', null, false), pcF('计费方式', '下拉', ['按箱计费', '整趟定价'], false),
  ],
}
export const PC_POOLS = {
  ordinary: ['托运企业', '运输类型', '装货地址', '装货时间', '卸货地址', '卸货时间', '是否拼车', '计费方式', '货品明细', '备注', '联系人', '联系电话'],
  multi: ['托运企业', '装卸点（多段）', '分段货品', '分段计费', '是否拼车', '运输类型', '备注', '联系人'],
  container: ['托运企业', '箱号', '箱型尺寸', '提箱地点', '还箱地点', '提箱时间', '还箱时间', '货品明细', '计费方式', '备注', '联系人'],
}
export const PC_CTRL_DEFAULT = {
  备注: '多行文本', 联系人: '文本', 联系电话: '文本', 运输类型: '下拉', 箱型尺寸: '下拉', 分段计费: '下拉', 计费方式: '下拉',
}
export const PC_TYPES = [
  { key: 'ordinary', name: '普通运输（整车 · 一装一卸）', desc: '一装一卸、短倒运输', enabled: true },
  { key: 'multi', name: '多装多卸', desc: '一装多卸 / 多装一卸 / 多装多卸（多段）', enabled: true },
  { key: 'container', name: '集装箱运输', desc: '提箱 → 装货 → 卸货 → 还箱', enabled: true },
]
export const clone = value => JSON.parse(JSON.stringify(value))
export function createPlanConfig() {
  const state = {}
  PC_TYPES.forEach(type => { state[type.key] = clone(PC_DEFS[type.key]) })
  return { types: clone(PC_TYPES), state, active: 'ordinary' }
}

/* ---------- 画布图与模板 ---------- */
export function buildGraph(t) {
  const ns = []
  const es = []
  const add = (id, label, app, kind, xy) => ns.push({ id, label, app, kind, xy })
  if (t.hasConsign) add('consign', '托运单', '托运单管理', 'biz')
  add('plan', '创建计划', '公路运输计划', 'biz')
  add('dispatch', '调度中心', '散杂货调度（公路）', 'biz')
  if (t.turn) add('turn', '委外承运商', '运输任务', 'branch')
  if (t.internal) add('internal', '内部调度', '运输任务', 'branch')
  if (t.driver) add('driver', '指派司机', '运输任务', 'branch')
  if (t.turn || t.internal) add('task', '运输任务', '运输任务', 'task')
  add('load', '装货', '运输任务', 'exec', [850, 320])
  add('unload', '卸货', '运输任务', 'exec', [850, 460])
  add('waybill', '运单中心', '运单中心', 'exec')
  add('review', '复核', '结算审核', 'exec')
  add('settle', '运输结算', '运输结算', 'settle')
  if (t.hasConsign) es.push(['consign', 'plan'])
  es.push(['plan', 'dispatch'])
  if (t.turn) es.push(['dispatch', 'turn'])
  if (t.internal) es.push(['dispatch', 'internal'])
  if (t.driver) es.push(['dispatch', 'driver'])
  if (t.turn) es.push(['turn', 'task'])
  if (t.internal) es.push(['internal', 'task'])
  if (t.driver) es.push(['driver', 'load'])
  if (t.turn || t.internal) es.push(['task', 'load'])
  es.push(['load', 'unload'], ['unload', 'waybill'], ['waybill', 'review'], ['review', 'settle'])
  return { ns, es }
}

export function createNode(data) {
  const xy = data.xy || POS[data.id] || [30, 40]
  return {
    id: data.id,
    name: data.name ?? data.label,
    app: data.app,
    kind: data.kind,
    branch: data.branch ?? data.kind === 'branch',
    type: data.type || TYPE_BY_ID[data.id] || 'app',
    x: xy[0],
    y: xy[1],
    fields: data.fields || (data.app ? fieldsFor(data.app) : []),
    summary: '',
    objects: null,
  }
}

export function createDraft(index) {
  const template = TEMPLATES[index]
  const { ns, es } = buildGraph(template)
  return {
    templateId: template.id,
    nodes: ns.map(item => createNode({
      id: item.id, name: item.label, app: item.app, kind: item.kind, xy: item.xy,
      type: TYPE_BY_ID[item.id] || 'app',
      fields: item.app ? fieldsFor(item.app) : [],
    })),
    edges: es.map(([from, to]) => ({ from, to })),
    planConfig: createPlanConfig(),
    addSeq: 1,
  }
}

// 汇总与画布共用原讨论稿的「一专一线＋调度」场景。
export const SCENARIO_NAME = '一专一线＋调度'
export const SCENARIO_INDEX = TEMPLATES.findIndex(template =>
  template.hasConsign && template.turn && template.driver && !template.internal)
export const TEMPLATE_TITLE = index =>
  (index === SCENARIO_INDEX ? SCENARIO_NAME : TEMPLATES[index].id) + ' · 公路'

/* 计划类型文案（节点摘要与预览标题共用） */
export function planTypesText(planConfig) {
  return planConfig.types
    .filter(item => item.enabled)
    .map(item => (item.name.startsWith('普通') ? '一装一卸' : item.name.startsWith('多装') ? '多装多卸' : '集装箱'))
    .join(' · ')
}

/* 结算对象：仅当流程里存在对应对象节点且未被取消勾选时生效 */
export const SETTLEMENT_OBJECTS = [
  ['consign', '托运企业'],
  ['turn', '承运商'],
  ['driver', '司机'],
]
export function settlementObjects(nodes) {
  const settle = nodes.find(node => node.id === 'settle')
  if (!settle) return []
  return SETTLEMENT_OBJECTS
    .filter(([key]) => nodes.some(node => node.id === key) && settle.objects?.[key] !== false)
    .map(([, label]) => label)
}

/* ---------- 连线路径：正交折线 + 圆角 ---------- */
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
function roundedPath(points, radius = 9) {
  const pts = points.filter((p, i) => i === 0 || Math.abs(p.x - points[i - 1].x) > 0.5 || Math.abs(p.y - points[i - 1].y) > 0.5)
  if (pts.length < 2) return ''
  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = pts[i - 1]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const d1 = dist(p0, p1)
    const d2 = dist(p1, p2)
    if (d1 < 0.1 || d2 < 0.1) { d += ` L ${p1.x} ${p1.y}`; continue }
    const r = Math.min(radius, d1 / 2, d2 / 2)
    const ix = p1.x + (p0.x - p1.x) / d1 * r
    const iy = p1.y + (p0.y - p1.y) / d1 * r
    const ox = p1.x + (p2.x - p1.x) / d2 * r
    const oy = p1.y + (p2.y - p1.y) / d2 * r
    d += ` L ${ix} ${iy} Q ${p1.x} ${p1.y} ${ox} ${oy}`
  }
  const last = pts[pts.length - 1]
  d += ` L ${last.x} ${last.y}`
  return d
}
export function edgePath(a, b) {
  const acx = a.x + NODE_W / 2
  const acy = a.y + NODE_H / 2
  const bcx = b.x + NODE_W / 2
  const bcy = b.y + NODE_H / 2
  const dx = bcx - acx
  const dy = bcy - acy
  if (Math.abs(dx) >= Math.abs(dy)) {
    const right = dx >= 0
    const sx = right ? a.x + NODE_W : a.x
    const tx = right ? b.x : b.x + NODE_W
    if (Math.abs(acy - bcy) < 1) return `M ${sx} ${acy} L ${tx} ${bcy}`
    const mx = (sx + tx) / 2
    return roundedPath([{ x: sx, y: acy }, { x: mx, y: acy }, { x: mx, y: bcy }, { x: tx, y: bcy }])
  }
  const down = dy >= 0
  const sy = down ? a.y + NODE_H : a.y
  const ty = down ? b.y : b.y + NODE_H
  if (Math.abs(acx - bcx) < 1) return `M ${acx} ${sy} L ${acx} ${ty}`
  const my = (sy + ty) / 2
  return roundedPath([{ x: acx, y: sy }, { x: acx, y: my }, { x: bcx, y: my }, { x: bcx, y: ty }])
}
/* 拖动连线时的临时曲线 */
export function drawPath(from, to) {
  const ax = from.x + NODE_W
  const ay = from.y + NODE_H / 2
  return `M ${ax} ${ay} C ${ax + 30} ${ay}, ${to.x - 30} ${to.y}, ${to.x} ${to.y}`
}

/* ---------- 计划预览页：预填数据（原 HTML pvStop / planFormHTML 的示例值） ---------- */
export const PLAN_PREVIEW = {
  typeLabel: type => (type === 'ordinary' ? '普通运输' : type === 'multi' ? '多装多卸' : '集装箱运输'),
  carpoolHint: 'ⓘ 允许该计划的货品跟其它计划货品混合同一辆车里运输',
  places: ['富邦总部大楼', 'A仓', 'B仓'],
  companies: ['示例货主A', '示例货主B', '示例货主C'],
  operators: ['示例操作员'],
  boxTypes: ['20GP', '40GP', '40HQ', '45HQ'],
  containerBilling: ['按箱计费', '整趟定价'],
  fences: ['请选择围栏', '富邦总部大楼电子围栏'],
  feeTemplates: ['模板一', '公路运输模板', '短倒运输模板'],
  feeConditions: ['按重量', '按体积', '按数量', '按趟次'],
  feeBases: ['装货重量', '卸货重量'],
  lossRules: ['路耗3', '路耗2', '重量扣减规则', '0924路耗模板'],
  cargoSample: { code: '—', name: '小麦', volume: '30', weight: '50', quantity: '—', price: '20', total: '1000.00', packaging: '袋装', remark: '—' },
  baseFee: '1000.00 元（装货重量 50 吨 × 20 元）',
  /* 多装多卸：两装两卸；普通：一装一卸 */
  stops: multi => (multi ? ['装货', '装货', '卸货', '卸货'] : ['装货', '卸货']),
}
