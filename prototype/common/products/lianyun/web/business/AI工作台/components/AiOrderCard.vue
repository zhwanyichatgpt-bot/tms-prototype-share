<script setup>
// 首页展示数据来自已确认材料重现，仅用于本地原型；不接真实识别接口。
import { computed, nextTick, ref } from 'vue'
import { ElDialog } from 'element-plus'
import waybillPhoto from '../assets/home-scenes/order-photo-waybill.png'

defineProps({ scene: { type: Object, required: true } })
const emit = defineEmits(['detail', 'try'])
const root = ref(null)
const active = ref('photo')
const materialZoom = ref(false)
const tabs = [
  { id: 'wechat', name: '微信建单', icon: '聊' },
  { id: 'photo', name: '照片建单', icon: '图' },
  { id: 'sheet', name: '表格建单', icon: '表' },
]
// 按原话分行排版，文字内容不增删
const message = [
  '申请：2026年6月8日',
  '申请拉运巴隆图9号特大块',
  '采购数量：3000吨',
  '采购单价：355元/吨（矿价）',
  '',
  '货物指定到站地址：海勒斯壕站台',
  '',
  '公司余款：1780000元',
  '本次用款：1065000元',
  '余款：715000元',
].join('\n')
const photo = {
  date: '2025年06月08日', loading: '马钢（集团）控股有限公司炼钢厂', unloading: '四川省成都市城厢站',
  sender: '马钢（集团）控股有限公司炼钢厂', receiver: '成都长峰贸易有限公司',
  goods: [
    { name: '热轧卷板（Q235B）', count: 20, kg: 22000, volume: 20.5 },
    { name: '热轧卷板（Q355B）', count: 15, kg: 16500, volume: 15.3 },
    { name: '热轧卷板（SS400）', count: 10, kg: 11000, volume: 10.2 },
  ],
}
const photoTotal = computed(() => photo.goods.reduce((sum, row) => ({ count: sum.count + row.count, kg: sum.kg + row.kg, volume: sum.volume + row.volume }), { count: 0, kg: 0, volume: 0 }))
// 同一批次可以包含多行货品：四行明细按三个批次形成三张托运单。
const sheetRows = [
  { batch: 'A', from: '马钢（集团）控股有限公司炼钢厂', to: '成都城厢站', name: '热轧卷板（Q235B）', kg: 22000 },
  { batch: 'A', from: '马钢（集团）控股有限公司炼钢厂', to: '成都城厢站', name: '热轧卷板（Q355B）', kg: 16500 },
  { batch: 'B', from: '马钢（集团）控股有限公司炼钢厂', to: '成都城厢站', name: '热轧卷板（S400）', kg: 11000 },
  { batch: 'C', from: '北山煤场', to: '东河货场', name: '原煤', kg: 200000 },
]
const batches = computed(() => {
  const grouped = new Map()
  for (const row of sheetRows) {
    if (!grouped.has(row.batch)) grouped.set(row.batch, { batch: row.batch, from: row.from, to: row.to, goods: [], kg: 0 })
    const batch = grouped.get(row.batch)
    batch.goods.push(row.name)
    batch.kg += row.kg
  }
  return [...grouped.values()]
})
const tons = kg => +(kg / 1000).toFixed(2)

// 右侧按线上「新建托运单 · 运输信息」表单还原：识别到的字段填值，未识别的保持线上占位
const activeBatch = ref('A')
const fmt = value => value == null ? null : Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const goodsRow = ({ name, count = null, ton = null, volume = null, price = null }) => ({
  name, count: count == null ? null : String(count), ton: fmt(ton), volume: fmt(volume), price: fmt(price), amount: price != null && ton != null ? fmt(price * ton) : null,
})
const node = (type, address, time = null) => ({ type, address, time })
const goodsColumns = [
  { key: 'count', label: '数量' }, { key: 'ton', label: '重量(吨)' }, { key: 'volume', label: '体积(m³)' },
  { key: 'price', label: '单价(元)' }, { key: 'amount', label: '货品总价(元)' },
]
const form = computed(() => {
  let result
  if (active.value === 'wechat') {
    result = { nodes: [node('装货', null), node('卸货', '海勒斯壕站台')], goods: [goodsRow({ name: '巴隆图9号特大块', ton: 3000, price: 355 })], total: '3,000.00吨 · 货品总价 1,065,000.00元' }
  } else if (active.value === 'photo') {
    result = { nodes: [node('装货', photo.loading, '2025-06-08'), node('卸货', photo.unloading)], goods: photo.goods.map(row => goodsRow({ name: row.name, count: row.count, ton: row.kg / 1000, volume: row.volume })), total: `${photoTotal.value.count}件 · ${fmt(photoTotal.value.kg / 1000)}吨 · ${photoTotal.value.volume.toFixed(1)}m³` }
  } else {
    const batch = batches.value.find(item => item.batch === activeBatch.value)
    result = { nodes: [node('装货', batch.from), node('卸货', batch.to)], goods: sheetRows.filter(row => row.batch === batch.batch).map(row => goodsRow({ name: row.name, ton: row.kg / 1000 })), total: `${fmt(batch.kg / 1000)}吨` }
  }
  // 只展示识别到值的列，不铺满整张线上表单
  return { ...result, columns: goodsColumns.filter(col => result.goods.some(row => row[col.key] != null)) }
})
const experienceText = computed(() => {
  if (active.value === 'wechat') return `根据这段微信消息创建托运单：\n${message}`
  if (active.value === 'photo') return `根据纸质托运单创建托运单：装货地${photo.loading}，卸货地${photo.unloading}。${photo.goods.map(row => `${row.name}，${row.count}件，${row.kg}kg，${row.volume.toFixed(1)}m³`).join('；')}。`
  return `把发货计划表按发货批次批量建成托运单，同批次的多行货品合在一张单里：\n${sheetRows.map(row => `批次${row.batch}｜${row.from} → ${row.to}｜${row.name}｜${row.kg}kg`).join('\n')}`
})
async function moveTab(event, direction) {
  const current = tabs.findIndex(tab => tab.id === active.value)
  active.value = tabs[(current + direction + tabs.length) % tabs.length].id
  await nextTick()
  root.value?.querySelector(`#order-tab-${active.value}`)?.focus()
}
</script>

<template>
  <article id="order-card" ref="root" class="order-card" aria-label="AI 建单">
    <header class="order-head">
      <div class="order-icon"><img :src="scene.image" alt="" /></div>
      <div class="order-heading"><h3>AI 建单 <span class="hot-badge">热门</span></h3><p>微信、照片、表格丢进来，托运单自动填好</p></div>
      <button type="button" class="order-detail" @click="emit('detail')">详情 ›</button>
    </header>

    <section id="order-preview" class="order-preview" role="tabpanel" :aria-labelledby="`order-tab-${active}`" :data-mode="active">
      <section class="order-source">
      <header class="source-bar"><h4>{{ active === 'wechat' ? '客户微信原话' : active === 'photo' ? '纸质托运单照片' : '发货计划表' }}</h4></header>
      <section class="order-material" role="button" tabindex="0" :aria-label="active === 'wechat' ? '放大微信原话' : active === 'photo' ? '放大纸质托运单' : '放大发货计划表'" @click="materialZoom = true" @keydown.enter.prevent="materialZoom = true" @keydown.space.prevent="materialZoom = true">
        <div v-if="active === 'wechat'" class="wechat-source">
          <div class="message-bubble"><pre>{{ message }}</pre></div>
        </div>
        <div v-else-if="active === 'photo'" class="photo-source">
          <img :src="waybillPhoto" alt="河南泽霖货物托运单照片" />
        </div>
        <div v-else class="sheet-source">
          <h4><span>表</span> 发货计划.xlsx</h4>
          <table class="source-table"><thead><tr><th>批次</th><th>货物名称</th><th>重量(kg)</th></tr></thead>
            <tbody><tr v-for="(row, index) in sheetRows" :key="index"><td>{{ row.batch }}</td><td>{{ row.name }}</td><td>{{ row.kg.toLocaleString('en-US') }}</td></tr></tbody>
          </table>
          <p v-for="batch in batches" :key="batch.batch" class="sheet-route">{{ batch.batch }}：{{ batch.from }} → {{ batch.to }}</p>
        </div>
      </section>
      </section>

      <span class="order-ai" aria-hidden="true">AI</span>

      <section class="order-result" aria-label="识别后的托运单">
        <header class="result-bar"><h4>{{ active === 'sheet' ? '批量新建托运单' : '新建托运单' }}</h4><span>待核对信息</span></header>
        <div class="result-body">
          <nav v-if="active === 'sheet'" class="batch-tabs" aria-label="批量生成的托运单">
            <button v-for="batch in batches" :key="batch.batch" type="button" :class="{ active: activeBatch === batch.batch }" @click.stop="activeBatch = batch.batch">托运单{{ batch.batch }}<small>{{ tons(batch.kg) }}吨</small></button>
          </nav>
          <h5 class="result-section">运输信息</h5>
          <div class="node-list">
            <div v-for="item in form.nodes" :key="item.type" class="node-line">
              <span class="field select">{{ item.type }}</span>
              <span class="field address" :class="{ empty: !item.address }" :title="item.address || ''">{{ item.address || '请选择地址' }}</span>
              <span class="field" :class="{ empty: !item.time }">{{ item.time || '◷ 选择时间' }}</span>
            </div>
          </div>
          <div class="node-goods">
            <table>
              <thead><tr><th>货品</th><th v-for="col in form.columns" :key="col.key">{{ col.label }}</th></tr></thead>
              <tbody><tr v-for="row in form.goods" :key="row.name">
                <td><span class="cell select" :title="row.name">{{ row.name }}</span></td>
                <td v-for="col in form.columns" :key="col.key"><span class="cell">{{ row[col.key] }}</span></td>
              </tr></tbody>
            </table>
          </div>
          <p class="result-total"><i aria-hidden="true">▣</i>运输货品总计：<b>{{ form.total }}</b></p>
        </div>
      </section>
    </section>

    <footer class="order-footer">
      <div class="order-tabs" role="tablist" aria-label="建单材料类型">
        <button v-for="tab in tabs" :id="`order-tab-${tab.id}`" :key="tab.id" type="button" role="tab" :aria-selected="active === tab.id" aria-controls="order-preview" :tabindex="active === tab.id ? 0 : -1"
          :class="{ active: active === tab.id }" @click="active = tab.id" @keydown.left.prevent="moveTab($event, -1)" @keydown.right.prevent="moveTab($event, 1)">
          <i :class="tab.id" aria-hidden="true">{{ tab.icon }}</i>{{ tab.name }}
        </button>
      </div>
      <el-button type="primary" @click="emit('try', experienceText)">体验 AI 建单 →</el-button>
    </footer>
  </article>
  <ElDialog v-model="materialZoom" :title="active === 'wechat' ? '微信原话' : active === 'photo' ? '纸质托运单' : '发货计划表'" width="1100px" append-to-body class="order-material-dialog">
    <div class="enlarged-material">
      <pre v-if="active === 'wechat'">{{ message }}</pre>
      <img v-else-if="active === 'photo'" class="enlarged-photo" :src="waybillPhoto" alt="河南泽霖货物托运单照片" />
      <template v-else><h3>发货计划.xlsx</h3><table class="source-table"><thead><tr><th>批次</th><th>发货地</th><th>到站</th><th>货物</th><th>重量(kg)</th></tr></thead><tbody><tr v-for="(row, index) in sheetRows" :key="index"><td>{{ row.batch }}</td><td>{{ row.from }}</td><td>{{ row.to }}</td><td>{{ row.name }}</td><td>{{ row.kg.toLocaleString('en-US') }}</td></tr></tbody></table></template>
    </div>
  </ElDialog>
</template>

<style scoped>
/* 卡片外壳与调度、风控、结算卡一致 */
.order-card { box-sizing:border-box;grid-column:1 / -1;width:100%;min-width:0;container-type:inline-size;scroll-margin-top:24px;padding:24px;border:1px solid #fff;border-radius:18px;background:linear-gradient(135deg,#edf5ff,#f9fbff 40%,#fff);box-shadow:0 10px 25px #355e9d08,0 2px 5px #355e9d03;color:#243047; }
.order-card *,.enlarged-material * { box-sizing:border-box; }
.order-card h3,.order-card h4,.order-card h5,.order-card p { margin:0; }
.order-card button { font-family:inherit;cursor:pointer; }
.order-card button:focus-visible,.order-material:focus-visible { outline:2px solid #9ab4ff;outline-offset:2px; }
.order-head { display:flex;align-items:center;gap:12px;margin-bottom:20px; }
.order-icon { display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:12px;background:#e3edff; }
.order-icon img { width:34px;height:34px;object-fit:contain; }
.order-heading { min-width:0; }
.order-heading h3 { display:flex;align-items:center;gap:8px;font-size:22px;line-height:1.3; }
.hot-badge { padding:2px 6px;border-radius:5px;background:#e5eeff;color:#4377f4;font-size:12px;font-weight:500; }
.order-heading p { margin-top:4px;font-size:14px;line-height:1.5;color:#66728b; }
.order-detail { align-self:flex-start;margin-left:auto;padding:4px 0;border:0;background:none;color:#7a8aa4;font-size:12px;white-space:nowrap; }
.order-detail:hover { color:#3a65ff; }

/* 左右两栏同高、同一套面板 */
.order-preview { display:grid;grid-template-columns:minmax(0,1fr) 28px minmax(0,1.1fr);align-items:stretch;gap:16px; }
/* 微信原话较短，左栏按气泡收窄，把宽度让给托运单 */
.order-preview[data-mode="wechat"] { grid-template-columns:minmax(300px,.6fr) 28px minmax(0,1.4fr); }
.order-preview[data-mode="wechat"] .message-bubble { align-self:stretch; }
.order-source,.order-result { display:flex;flex-direction:column;min-width:0;border:1px solid #e3e9f5;border-radius:12px;background:#fff;overflow:hidden; }
.source-bar,.result-bar { display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:0 16px;border-bottom:1px solid #e8eef8; }
.source-bar h4 { font-size:14px;font-weight:600;color:#3d4558; }
.order-material { display:flex;flex-direction:column;flex:1;padding:16px;cursor:zoom-in; }
/* 材料与成果两栏等高：材料内容和成果内容都撑满面板，底边对齐 */
.order-material > * { flex:1; }
.order-ai { align-self:center;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#3a65ff;color:#fff;font-size:12px;font-weight:700;font-style:italic;box-shadow:0 4px 10px rgb(58 101 255 / 25%); }

.order-material:has(.wechat-source) { padding:0; }
/* 微信原话：灰底上一个白色气泡，按内容宽高，不拉伸 */
.wechat-source { display:flex;flex-direction:column;padding:16px;background:#f1f2f5; }
.message-bubble { position:relative;align-self:flex-start;padding:10px 14px;border-radius:6px;background:#fff;box-shadow:0 1px 2px rgb(31 38 51 / 6%); }
.message-bubble pre { position:relative;margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:14px;line-height:1.75;color:#243047; }
.photo-source { display:flex;align-items:flex-start;justify-content:center; }
.photo-source img { display:block;width:100%;height:auto;border:1px solid #e3e6ec;border-radius:4px;box-shadow:0 3px 8px rgb(31 38 51 / 8%); }
.enlarged-photo { display:block;width:100%;height:auto; }
.sheet-source h4 { display:flex;align-items:center;gap:6px;margin-bottom:10px;font-size:14px;font-weight:500; }
.sheet-source h4 span { padding:1px 4px;border-radius:3px;background:#18864d;color:#fff;font-size:12px; }
.sheet-route { margin-top:8px;font-size:13px;line-height:1.5;color:#6b7487; }
.source-table { width:100%;margin-top:8px;border-collapse:collapse;font-size:13px;line-height:1.6;color:#3d4558; }
.source-table td,.source-table th { padding:4px;border:1px solid #cbd2de;text-align:center; }
.source-table th { background:#f2f4f7;font-weight:500;white-space:nowrap; }
.source-table .source-total { font-weight:700; }

/* 新建托运单：对齐托运单录入样式 */
.result-bar h4 { font-size:15px;font-weight:700;color:#243047; }
.result-bar span { padding:2px 8px;border-radius:999px;background:#fff4e6;color:#d97706;font-size:12px; }
.result-body { display:flex;flex-direction:column;flex:1;gap:14px;padding:16px; }
.result-section { padding-left:8px;border-left:3px solid #3a65ff;font-size:14px;font-weight:700;line-height:1.2;color:#243047; }
/* 线上新建托运单表单的只读还原：灰色占位=未识别，深色=AI 已填 */
.order-result { container-type:inline-size; }
.batch-tabs { display:flex;gap:8px; }
.batch-tabs button { display:inline-flex;align-items:baseline;gap:6px;padding:4px 12px;border:1px solid #dcdfe6;border-radius:4px;background:#fff;color:#3d4558;font-size:13px; }
.batch-tabs small { color:#8a93a6;font-size:12px; }
.batch-tabs .active { border-color:#3a65ff;background:#eef3ff;color:#3a65ff; }
.node-list { position:relative;display:flex;flex-direction:column;gap:8px;padding-left:16px; }
.node-line { position:relative; }
.node-line::before { content:'';position:absolute;left:-15px;top:11px;width:5px;height:5px;border:1px solid #8a9ab8;border-radius:50%;background:#fff; }
.node-list::before { content:'';position:absolute;left:4px;top:14px;bottom:14px;border-left:1px dashed #c8cdd6; }
.node-line { display:grid;grid-template-columns:64px minmax(0,1fr) 110px;gap:8px; }
.field,.cell { display:flex;align-items:center;min-width:0;height:28px;padding:0 8px;border:1px solid #dcdfe6;border-radius:2px;background:#fff;color:#243047;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
.field.empty,.cell.empty { color:#b4bac5; }
/* 下拉箭头与 Element Plus 选择框一致：细线向下折角，浅灰色 */
.field.select::after,.cell.select::after { content:'';flex:none;width:6px;height:6px;margin:-3px 2px 0 auto;border-right:1.5px solid #a8abb2;border-bottom:1.5px solid #a8abb2;transform:rotate(45deg); }
.field.select,.cell.select { gap:8px; }
.node-goods { border:1px solid #e6e8ec;background:#fff; }
.node-goods table { width:100%;border-collapse:collapse; }
.node-goods th { padding:7px 6px;font-size:12px !important;border-right:1px solid #eceef2;background:#f5f6f8;color:#243047;font-size:13px;font-weight:600;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
.node-goods td { padding:6px;border-top:1px solid #eceef2;border-right:1px solid #eceef2; }
.node-goods th:last-child,.node-goods td:last-child { border-right:0; }
.node-goods td:first-child { width:42%; }
.cell { height:26px;padding:0 5px; }
.result-total { display:flex;align-items:center;gap:8px;margin-top:auto;padding:10px 12px;border:1px solid #dfe8fb;border-radius:4px;background:#f3f7ff;color:#3d4558;font-size:13px; }
.result-total i { display:grid;place-items:center;width:18px;height:18px;border-radius:4px;background:#3a65ff;color:#fff;font-size:11px;font-style:normal; }
.result-total b { color:#243047; }

.order-footer { display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:20px;padding-top:16px;border-top:1px solid #e7eef9; }
.order-tabs { display:flex;align-items:center;gap:4px; }
.order-tabs button { display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border:0;border-radius:8px;background:transparent;color:#5b6475;font-size:14px;white-space:nowrap; }
.order-tabs .active { background:#e5eeff;color:#3a65ff;font-weight:600; }
.order-tabs i { display:inline-grid;place-items:center;width:18px;height:18px;border-radius:4px;background:#389bff;color:#fff;font-size:12px;font-style:normal; }
.order-tabs .wechat { background:#16a34a; }
.order-tabs .sheet { background:#18864d; }
.order-footer :deep(.el-button) { height:36px;margin:0;padding:8px 16px;border-radius:8px;font-size:14px;--el-button-bg-color:#3a65ff;--el-button-border-color:#3a65ff; }

.enlarged-material { font-size:16px;line-height:1.8; }
.enlarged-material pre { font:inherit;white-space:pre-wrap; }
.enlarged-material .source-table { font-size:16px; }
@container (max-width:760px) { .order-preview,.order-preview[data-mode="wechat"] { grid-template-columns:1fr; } .order-ai { display:none; } .order-footer { flex-wrap:wrap; } }
</style>

<style>.order-material-dialog.el-dialog { max-width:calc(100vw - 40px); }</style>
