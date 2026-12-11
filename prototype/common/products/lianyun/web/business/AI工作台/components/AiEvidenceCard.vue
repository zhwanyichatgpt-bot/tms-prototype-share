<script setup>
// 840px阅读版，两卡共用展示外壳；计算与原始资料维护在独立数据文件。
import { computed, nextTick, ref } from 'vue'
import { ElButton, ElImageViewer } from 'element-plus'
import AiInvoiceEvidenceTable from './AiInvoiceEvidenceTable.vue'
import { invoice, monitoring, reference, rowById, variances, totalCents, deltaTotalCents, laneEvents, videoEvents, videoWindowSeconds, money, duration, experienceText } from '../evidence-card-data.js'
const props = defineProps({ kind: { type: String, required: true } })
const emit = defineEmits(['try'])
const isSettlement = computed(() => props.kind === 'settlement')
const name = computed(() => isSettlement.value ? '结算' : '风控')
const filter = ref('all')
const previewImage = ref('')
const filters = [{ id: 'all', label: '全部' }, { id: 'driving', label: '驾驶风险' }, { id: 'signal', label: '设备信号' }]
const groups = computed(() => monitoring.groups.filter(group => filter.value === 'all' || (filter.value === 'driving' ? ['driving', 'idling'].includes(group.id) : group.id === 'signal')))
const metrics = computed(() => isSettlement.value ? [
  { label: '账单记录', value: invoice.rows.length, unit: '笔' }, { label: '单价偏离', value: variances.length, unit: '笔', tone: 'orange' }, { label: '同车变价', value: reference.comparisonRowIds.length ? 1 : 0, unit: '组' },
] : [
  { label: '车道偏离', value: laneEvents.length, unit: '条', tone: 'red' }, { label: '视频信号丢失', value: videoEvents.length, unit: '条', tone: 'orange' }, { label: '怠速关注', value: monitoring.statuses.length, unit: '辆' },
])
const detail = ref('')
const panel = ref(null)
const targetId = ref(null)
const highlight = ref([])
let opener
const target = computed(() => variances.find(item => item.row[0] === targetId.value))
const group = computed(() => monitoring.groups.find(item => item.id === detail.value))
const events = computed(() => detail.value === 'risk-source' ? monitoring.alarms : monitoring.alarms.filter(event => group.value?.eventIds.includes(event.id)))
const title = computed(() => {
  if (detail.value === 'invoice') return `物流运输对账单 · ${invoice.rows.length} 条明细`
  if (detail.value === 'rate') return `第 ${target.value.row[0]} 行 · ${target.value.row[3]} 单价比较`
  if (detail.value === 'same-vehicle') return '桂AAH312 · 同车同方向单价变化'
  if (detail.value === 'risk-source') return '至简管车 · 原始报警与车辆状态'
  return group.value?.title || ''
})
async function openDetail(mode, id = null, rowIds = []) {
  if (!detail.value) opener = document.activeElement
  targetId.value = id
  highlight.value = rowIds
  detail.value = mode
  await nextTick()
  panel.value?.focus({ preventScroll: true })
  const destination = rowIds.length ? panel.value?.querySelector(`#invoice-row-${rowIds[0]}`) : panel.value
  destination?.scrollIntoView({ behavior: 'instant', block: rowIds.length ? 'center' : 'start' })
}
async function closeDetail() {
  detail.value = ''
  await nextTick()
  opener?.focus()
}
function tryCard() { emit('try', experienceText(props.kind)) }
</script>

<template>
  <article :id="`${kind}-card`" class="evidence-card scenario-card" :aria-label="`AI ${name}`">
    <header class="card-head"><div class="card-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><template v-if="isSettlement"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v5c0 4 16 4 16 0V5M4 10v5c0 4 16 4 16 0v-5M4 15v4c0 4 16 4 16 0v-4"/></template><template v-else><path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6z"/><path d="m8 12 3 3 5-6"/></template></svg></div><div class="card-title"><h3>AI {{ name }}<span class="hot">热门</span></h3><p>{{ isSettlement ? '账单明细自动梳理，价格异动一眼看清' : '从车辆报警中找重点，具体到车、到人' }}</p></div><button type="button" class="card-detail" @click="openDetail(isSettlement ? 'invoice' : 'risk-source')">详情 ›</button></header>
    <div class="card-body">
      <section v-if="isSettlement" class="material" aria-label="物流运输对账单">
        <h4 class="material-head"><span class="file-icon">X</span>物流运输对账单<small>1月—3月</small></h4>
        <button type="button" class="bill-sheet image-zoom" aria-label="放大查看原始24行账单" @click="previewImage = invoice.sourceImage"><img class="original-bill" :src="invoice.sourceImage" alt="原始物流运输对账单局部放大预览，点击可查看完整24行及全部列" /></button>
        <p class="material-note">承运方：{{ invoice.carrier }}<br>托运方：{{ invoice.shipper }}</p>
        <button type="button" class="source-link" @click="openDetail('invoice')">查看完整账单与原图<span>{{ invoice.rows.length }} 条记录 ›</span></button>
      </section>
      <section v-else class="material" aria-label="至简管车原始监控画面">
        <h4 class="material-head"><span class="monitor-dot"></span>在途监控<small>12.11 · 11:46</small></h4>
        <div class="monitor-screen"><div class="screen-toolbar"><strong>至简管车</strong><span>在途监控　运输调度</span></div><button type="button" class="image-zoom monitor-original" aria-label="放大查看完整监控画面" @click="previewImage = monitoring.sourceImage"><img :src="monitoring.sourceImage" alt="车辆预警地图局部放大预览，点击可查看完整监控画面" /></button><div class="screen-bottom"><span>实时报警</span><span>车辆状态</span><span>轨迹回放</span></div></div>
        <button type="button" class="source-link" @click="openDetail('risk-source')">查看原始画面与记录<span>{{ monitoring.alarms.length }} 条报警 ›</span></button>
      </section>
      <div class="ai-link" aria-hidden="true"><b>Ai</b><span>→</span></div>
      <section class="analysis" :aria-label="isSettlement ? 'AI账单分析' : 'AI风险分析'">
        <h4 class="analysis-title">AI {{ isSettlement ? '账单' : '风险' }}分析<span>{{ isSettlement ? '账单内部检查' : '当前画面' }}</span></h4>
        <div class="metrics"><div v-for="metric in metrics" :key="metric.label" class="metric" :class="metric.tone"><label>{{ metric.label }}</label><strong>{{ metric.value }}</strong><em>{{ metric.unit }}</em></div></div>
        <template v-if="isSettlement">
          <h4 class="section-label">崇左 → 贵港方向<small>同向参考 {{ reference.referencePrice }} 元/吨</small></h4>
          <button v-for="item in variances" :key="item.row[0]" type="button" class="issue-button" :data-rate-row="item.row[0]" @click="openDetail('rate', item.row[0])"><span class="issue-top"><b>第 {{ item.row[0] }} 行 · {{ item.row[3] }}</b><span class="status">单价偏高</span></span><p>{{ item.row[2] }} · {{ item.row[7] }} 吨</p><span class="price-pair"><strong>{{ item.row[8] }}</strong><span>元/吨　参考 {{ reference.referencePrice }}</span><em>+{{ item.deltaRate }} 元/吨 ›</em></span></button>
          <div class="advice"><h4>✦ AI 分析依据</h4><p>该方向 {{ reference.scopeRowIds.length }} 笔记录中，{{ reference.referenceRowIds.length }} 笔为 {{ reference.referencePrice }} 元/吨。若按此参考价比较，上述两笔差额为 <strong>{{ money(deltaTotalCents / 100) }} 元</strong>；合同价尚未提供。</p></div>
          <button type="button" class="follow-link" @click="openDetail('same-vehicle')"><b>另有同车变价：</b>桂AAH312，190 → 195 元/吨 ›</button>
        </template>
        <template v-else>
          <div class="risk-filters" aria-label="风险分析筛选"><button v-for="item in filters" :key="item.id" type="button" :data-risk-filter="item.id" :aria-pressed="filter === item.id" @click="filter = item.id">{{ item.label }}</button></div>
          <div class="risk-issues"><button v-for="item in groups" :key="item.id" type="button" class="issue-button risk-issue" :class="item.severity" :data-risk-group="item.id" @click="openDetail(item.id)"><span class="issue-top"><b>{{ item.title }}</b><span>查看依据 ›</span></span><template v-if="item.id === 'driving'"><p class="vehicle-line">{{ laneEvents[0].plate }} · {{ laneEvents[0].driver }}</p><p>车道偏离，优先联系驾驶员核查状态。</p></template><template v-else-if="item.id === 'signal'"><p class="vehicle-line">大方县 · {{ videoEvents.length }} 辆车 · {{ videoWindowSeconds }} 秒内</p><p>视频信号集中丢失，优先排查通信与设备。</p><p class="reason">{{ videoEvents.map(event => event.driver).join(' / ') }}</p></template><template v-else><p class="vehicle-line">{{ monitoring.statuses[0].plate }} · {{ monitoring.statuses[0].driver }}</p><p>怠速{{ duration(monitoring.statuses[0].durationSeconds) }}，结合装卸与等候状态排查。</p></template></button></div>
          <p class="source-count">{{ monitoring.alarms.length }} 条报警与 {{ monitoring.statuses.length }} 条车辆状态分别分析</p>
        </template>
      </section>
    </div>
    <footer class="card-foot"><div class="capabilities"><span class="active">{{ isSettlement ? '智能对账' : '报警分析' }}</span><span>{{ isSettlement ? '结算出单 · 回款查询' : '驾驶风险 · 运输异常' }}</span></div><ElButton type="primary" class="primary" :data-experience="kind" @click="tryCard">体验 AI {{ name }}　→</ElButton></footer>
  </article>
  <ElImageViewer v-if="previewImage" :url-list="[previewImage]" teleported @close="previewImage = ''" />

  <section v-if="detail" :id="`${kind}-evidence-panel`" ref="panel" class="evidence-panel" tabindex="-1" :aria-labelledby="`${kind}-evidence-title`" @keydown.esc.stop.prevent="closeDetail">
    <header><div><span>AI {{ name }} / {{ isSettlement ? '原始账单依据' : monitoring.capturedAt }}</span><h3 :id="`${kind}-evidence-title`">{{ title }}</h3></div><ElButton class="close-evidence" @click="closeDetail">收起 ×</ElButton></header>
    <div class="evidence-content">
      <template v-if="detail === 'invoice'">
        <AiInvoiceEvidenceTable :highlight="highlight" />
        <p class="context-note">数量列包含吨、趟、柜三类单位，不跨单位相加；金额合计为{{ money(totalCents / 100) }}元。第1、3、4行写“贵港港南区”，其余同向记录写“贵港”，当前只按城市方向比较，正式计价还需结合具体卸货点、合同与业务条件。</p>
      </template>
      <div v-else-if="detail === 'rate'" class="detail-grid">
        <div class="detail-block"><h4>同向参考值来自哪里</h4><p>崇左→贵港方向共{{ reference.scopeRowIds.length }}笔，其中{{ reference.referenceRowIds.length }}笔为{{ reference.referencePrice }}元/吨。方向分组含“贵港港南区”和“贵港”两种目的地表述，不等于合同或卸货点完全相同。</p><span class="big-number">{{ reference.referencePrice }} <small>元/吨</small></span><p>尚未提供合同价、系统运单价及附加费用依据，因此这里只识别价差，不认定多收，不自动核减。</p><div class="formula">{{ target.row[7] }} 吨 ×（{{ target.row[8] }} − {{ reference.referencePrice }}）元/吨 = {{ money(target.deltaCents / 100) }} 元</div><ElButton class="locate-invoice" @click="openDetail('invoice', null, [targetId])">定位到完整账单对应行 →</ElButton></div>
        <div><h4>参考记录与两笔偏离记录</h4><table class="evidence-table rate-evidence"><thead><tr><th>账单行</th><th>车牌</th><th>吨数</th><th>单价</th><th>参考差额/元</th></tr></thead><tbody><tr v-for="id in reference.scopeRowIds" :key="id" :class="{ selected: id === targetId, highlight: reference.higherRowIds.includes(id) }"><td>{{ id }}</td><td>{{ rowById.get(id)[3] }}</td><td>{{ rowById.get(id)[7] }}</td><td>{{ rowById.get(id)[8] }}</td><td>{{ rowById.get(id)[8] === reference.referencePrice ? '—' : money(Math.round(rowById.get(id)[7] * (rowById.get(id)[8] - reference.referencePrice) * 100) / 100) }}</td></tr></tbody></table><p class="context-note">两笔按参考单价比较的差额为{{ money(deltaTotalCents / 100) }}元。这是条件比较结果，不是已确认的应扣金额。</p></div>
      </div>
      <template v-else-if="detail === 'same-vehicle'"><div class="detail-block"><h4>3月7日190元/吨，3月10日195元/吨</h4><p>两笔均为平果市→佛山市、胶合板，账单显示单价相差5元/吨。价格变化本身可见，原因不能从账单中直接确定；可继续比较合同有效期、卸货点及附加费用。</p></div><AiInvoiceEvidenceTable :ids="reference.comparisonRowIds" :highlight="reference.comparisonRowIds" /><ElButton class="locate-invoice" @click="openDetail('invoice', null, reference.comparisonRowIds)">定位完整账单第12、13行 →</ElButton></template>
      <template v-else>
        <div class="detail-block"><template v-if="detail === 'risk-source'"><h4>当前截图可见{{ monitoring.alarms.length }}条报警、{{ monitoring.statuses.length }}条持续怠速状态</h4><p>统计范围仅为提供的这张画面，不代表近24小时或全车队的报警总数。地图上的贵F06366F、贵F09339F保留原始图像。</p></template><template v-else><h4>{{ group.text }}</h4><p v-if="detail === 'signal'">三条报警分别为11:46:36、11:46:40、11:46:42，首尾相差{{ videoWindowSeconds }}秒；均落在大方县，但不是同一精确坐标或同一路段的证据。需要结合网络状态、设备在线情况、平台日志继续定位，不能直接认定信号差，也不能据此排除设备故障。</p><p v-else-if="detail === 'driving'">原始画面提供的是车道偏离报警，没有连续驾驶时长或视频证据，因此不把它改写成疲劳驾驶。优先关注此条报警，建议联系驾驶员核查当前状态。</p><p v-else>截图中显示怠速中{{ duration(monitoring.statuses[0].durationSeconds) }}。未提供运输任务阶段、装卸作业与现场原因，因此不直接定性为异常停车。</p></template></div>
        <table v-if="events.length" class="evidence-table alarm-evidence"><thead><tr><th>车辆</th><th>司机</th><th>报警时间</th><th>报警类型</th><th>截图可见位置</th></tr></thead><tbody><tr v-for="event in events" :key="event.id"><td>{{ event.plate }}</td><td>{{ event.driver }}</td><td>{{ event.date }} {{ event.time }}</td><td>{{ event.type }}</td><td>{{ event.locationText }}</td></tr></tbody></table>
        <table v-else class="evidence-table idle-evidence"><thead><tr><th>车辆</th><th>司机</th><th>原始状态</th><th>持续时间</th></tr></thead><tbody><tr v-for="status in monitoring.statuses" :key="status.id"><td>{{ status.plate }}</td><td>{{ status.driver }}</td><td>{{ status.type }}</td><td>{{ duration(status.durationSeconds) }}</td></tr></tbody></table>
        <p v-if="detail === 'risk-source'" class="context-note">车辆列表另可见：{{ monitoring.statuses[0].plate }} / {{ monitoring.statuses[0].driver }} / 怠速中 {{ duration(monitoring.statuses[0].durationSeconds) }}。它是车辆状态记录，不与上述报警混算。</p>
      </template>
      <details v-if="detail !== 'rate'" :key="detail" class="full-source" :open="detail === 'risk-source'"><summary>查看所提供的{{ isSettlement ? '完整对账单' : '原始监控画面' }}</summary><img :src="isSettlement ? invoice.sourceImage : monitoring.sourceImage" :alt="isSettlement ? '24行物流运输对账单原图' : '至简管车在途监控原始截图'" /></details>
    </div>
  </section>
</template>

<style scoped>
.scenario-card { --blue:#3a65ff;--ink:#243047;--line:#e4eaf5;grid-column:1 / -1;align-self:start;justify-self:start;color:var(--ink);container-type:inline-size; }
.scenario-card *,.evidence-panel * { box-sizing:border-box; }
.scenario-card,.evidence-panel { box-sizing:border-box; }
.scenario-card h3,.scenario-card h4,.scenario-card p { margin:0; }
.scenario-card button { font-family:inherit;cursor:pointer; }
.scenario-card button:focus-visible { outline:2px solid #9ab4ff;outline-offset:3px; }
.scenario-card { background:linear-gradient(135deg,#edf5ff,#f9fbff 40%,#fff);border:1px solid white;border-radius:18px;box-shadow:0 10px 25px #355e9d08,0 2px 5px #355e9d03;min-width:0;container-type:inline-size;width:100%;max-width:100%;padding:24px;scroll-margin-top:24px; }
.card-head { display:flex;gap:10px;align-items:center;margin:0 0 20px;gap:12px; }
.card-icon { border-radius:12px;background:#dff5ee;color:#10aa7a;display:grid;place-items:center;flex:none;width:44px;height:44px; }
.card-icon svg { width:27px;height:27px;stroke-width:1.8; }
.card-title h3 { letter-spacing:.5px;line-height:1.2;display:flex;gap:9px;align-items:center;font-size:22px;line-height:1.3; }
.hot { font-size:12px;letter-spacing:0;background:#e5eeff;color:#4377f4;padding:3px 6px;border-radius:5px;font-weight:500; }
.card-title p { margin-top:4px;line-height:1.5;font-size:14px;color:#66728b; }
.card-detail { margin-left:auto;align-self:flex-start;background:none;border:0;color:#7a8aa4;font-size:12px;padding:4px 0;white-space:nowrap; }
.card-detail:hover { color:var(--blue); }
.card-body { display:grid;align-items:start;grid-template-columns:minmax(0,1fr) 28px minmax(0,1fr);gap:16px; }
.material,.analysis { border:1px solid var(--line);background:white;border-radius:11px;min-width:0;padding:14px; }
.material { display:flex;flex-direction:column; }
.material-head { font-weight:600;display:flex;align-items:center;gap:5px;line-height:1.7;font-size:14px;margin-bottom:11px; }
.file-icon { background:#16a777;color:#fff;border-radius:3px;padding:0 3px;font-size:12px; }
.material-head small { margin-left:auto;font-weight:400;white-space:nowrap;font-size:12px;color:#71839c; }
.material-head .monitor-dot { width:7px;height:7px;background:#17a778;border-radius:50%; }
.bill-sheet { border:1px solid #dfe6ef;border-radius:5px;overflow:hidden;background:white; }
.original-bill { display:block;width:100%;height:auto; }
.bill-caption { text-align:center;font-weight:600;background:#fbfcfe;font-size:13px;padding:11px 4px; }
.mini-table { width:100%;table-layout:fixed;border-collapse:collapse;line-height:1.65;font-size:12px; }
.mini-table th { font-weight:500;background:#789fc9;color:white;border:1px solid #96b2d2;text-align:center;font-size:12px;padding:7px 4px; }
.mini-table td { border:1px solid #e1e6ed;text-align:center;overflow-wrap:anywhere;padding:8px 4px;font-size:12px;color:#344d6e; }
.mini-table th:first-child { width:30px; }
.mini-table th:nth-child(2) { width:86px; }
.mini-table th:nth-child(3) { width:62px; }
.mini-table tr { transition:background .15s; }
.mini-table tr[data-row] td:first-child { color:#8d9bb0; }
.mini-table .row-highlight { background:#fff6e8; }
.mini-table .row-selected { background:#edf3ff;box-shadow:inset 2px 0 #4a78ff; }
.mini-table .ellipsis td { padding:1px;color:#aab3c0; }
.mini-table tfoot td { font-size:12px;color:#35516d;background:#f4f7fb;font-weight:600;padding:6px 3px; }
.mini-table tfoot td:last-child { color:#2f58c9;font-size:12px; }
.source-link { display:flex;align-items:center;justify-content:space-between;background:none;border:0;border-top:1px solid #eff2f7;margin-top:16px;padding:9px 0 0;color:#4776d8;text-align:left;gap:4px;font-size:12px;padding-top:12px;line-height:1.8; }
.source-link span { font-size:12px;color:#6d84a7; }
.material-note { font-size:12px;color:#6e819d;line-height:1.8;margin-top:10px; }
.ai-link { display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;align-self:stretch;color:#adc2ff; }
.ai-link b { display:grid;place-items:center;border-radius:50%;background:linear-gradient(135deg,#55b9ff,#3967ff);color:#fff;font-style:italic;border:2px solid white;box-shadow:0 3px 9px #3a65ff1a;width:30px;height:30px;font-size:13px; }
.ai-link span { font-size:16px;line-height:1; }
.analysis { background:linear-gradient(145deg,#f5f9ff,#fff 70%);border-color:#dfe8ff;box-shadow:0 3px 8px #3a65ff05; }
.analysis-title { color:#3165e8;display:flex;align-items:center;gap:5px;line-height:1.6;font-size:16px; }
.analysis-title:before { content:"";height:11px;width:3px;background:#3a65ff;border-radius:2px; }
.analysis-title span { margin-left:auto;font-weight:400;white-space:nowrap;font-size:12px;color:#7286a5; }
.metrics { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0 14px; }
.metric { background:linear-gradient(145deg,#fff,#edf3ff);border:1px solid #fff;border-radius:7px;box-shadow:0 2px 6px #427bba07;text-align:center;padding:10px 7px; }
.metric label { display:block;white-space:nowrap;font-size:12px;color:#607697;margin-bottom:5px; }
.metric strong { color:#3469f6;line-height:1.2;letter-spacing:-.5px;font-variant-numeric:tabular-nums;font-size:30px; }
.metric em { font-style:normal;margin-left:2px;font-size:12px;color:#7188a6; }
.metric.orange { background:linear-gradient(145deg,#fff,#fff3e6); }
.metric.orange strong { color:#cd7d29; }
.metric.red { background:linear-gradient(145deg,#fff,#fff0f1); }
.metric.red strong { color:#d65865; }
.section-label { color:#5c6e8c;display:flex;justify-content:space-between;align-items:center;font-size:13px;margin:12px 0 9px; }
.section-label small { font-weight:400;font-size:12px;color:#6e84a5; }
.issue-button { border:1px solid #e9edf5;background:#fff;border-radius:7px;margin:0 0 6px;display:block;width:100%;text-align:left;color:inherit;transition:box-shadow .15s,border-color .15s;padding:10px 11px;margin-bottom:8px; }
.issue-button:hover { border-color:#a8c0ff;box-shadow:0 3px 7px #4c79d412; }
.issue-button .issue-top { display:flex;gap:4px;align-items:center;justify-content:space-between; }
.issue-top b { font-size:12px;font-weight:600; }
.issue-top .status { color:#c4813d;background:#fff2df;padding:2px 4px;border-radius:3px;white-space:nowrap;font-size:12px; }
.issue-button p { font-size:12px;color:#7d8da6;line-height:1.7;margin-top:3px; }
.issue-button .price-pair { display:flex;align-items:baseline;gap:4px;font-size:13px;margin-top:6px; }
.price-pair strong { color:#c47826;font-size:18px; }
.price-pair span { font-size:12px;color:#6e83a2; }
.price-pair em { font-style:normal;margin-left:auto;color:#ad7536;font-size:12px; }
.advice { background:#edf4ff;border:1px solid #e5edff;border-radius:7px;padding:11px;margin-top:10px; }
.advice h4 { display:flex;gap:4px;align-items:center;color:#426cce;margin-bottom:4px;font-size:13px; }
.advice p { line-height:1.8;font-size:12px;color:#577397; }
.advice strong { color:#4d6fa8;font-weight:600; }
.follow-link { width:100%;text-align:left;display:block;background:none;border:0;color:#557dbb;padding:7px 1px 0;line-height:1.7;font-size:12px;padding-top:9px; }
.follow-link b { font-weight:500;color:#3f5e93; }
.card-foot { display:flex;align-items:center;justify-content:space-between;border-top:1px solid #e7eef9;padding:12px 2px 0;gap:8px;margin-top:17px;padding-top:15px; }
.capabilities { display:flex;align-items:center;flex-wrap:wrap;font-size:12px;gap:10px;color:#6c83a5; }
.capabilities .active { background:#eaf1ff;border:1px solid #dce7ff;color:#4270df;border-radius:5px;font-weight:500;font-size:12px;padding:7px 9px; }
.primary { display:flex;gap:8px;align-items:center;justify-content:center;color:#fff;background:linear-gradient(100deg,#437cff,#315bff);border:1px solid #3b68ff;border-radius:8px;box-shadow:0 4px 8px #4275e91a;font-weight:600;white-space:nowrap;font-size:14px;padding:10px 16px; }
.primary:hover { background:#2858e9; }
.monitor-screen { border:1px solid #dce5ec;border-radius:6px;overflow:hidden;background:#dce5ed; }
.screen-toolbar { display:flex;align-items:center;justify-content:space-between;color:#40536c;background:#eaf1f7;font-size:12px;padding:7px 8px; }
.screen-toolbar strong { font-weight:650;font-style:italic;font-size:12px; }
.map-crop { position:relative;overflow:hidden;background:#dce4eb;height:160px; }
.map-crop svg { width:100%;height:100%;display:block; }
.screen-bottom { color:#6f839d;display:flex;gap:8px;background:#edf2f8;font-size:12px;padding:6px 8px; }
.screen-bottom span:first-child { color:#3568dc;border-bottom:2px solid #3e70e6;padding-bottom:3px; }
.alarm-list { margin-top:10px; }
.alarm-row { display:flex;align-items:center;border-bottom:1px solid #edf0f5;gap:7px;padding:8px 0;font-size:12px; }
.alarm-row b { color:#4e6079;font-weight:500;white-space:nowrap;font-size:12px; }
.alarm-row small { font-size:12px;color:#6d84a5; }
.alarm-row>span { margin-left:auto;white-space:nowrap;color:#9b8c6d;font-size:12px; }
.alarm-row>span.lane { color:#cb6466; }
.idle-source { line-height:1.7;background:#faf8f1;border:1px solid #f2ecdb;border-radius:4px;margin:7px 0 0;font-size:12px;padding:8px;color:#687e9c;margin-top:10px; }
.idle-source strong { font-weight:500;color:#a78645; }
.risk-filters { display:flex;border-bottom:1px solid #e8edf6;gap:8px;margin-bottom:11px; }
.risk-filters button { border:0;border-bottom:2px solid transparent;background:none;color:#8c99ae;font-size:12px;padding:6px 7px 8px; }
.risk-filters button[aria-pressed=true] { color:#3f6cd0;border-bottom-color:#4a78f0; }
.risk-issue { position:relative;padding-left:10px; }
.risk-issue:before { content:"";position:absolute;width:3px;height:20px;top:8px;left:0;border-radius:2px;background:#d8a05c; }
.risk-issue.high:before { background:#e4737e; }
.risk-issue.notice:before { background:#6d9ed1; }
.risk-issue .issue-top b { font-size:12px; }
.risk-issue .issue-top span { color:#8ca0b7;font-size:12px; }
.risk-issue p { font-size:12px;line-height:1.7; }
.risk-issue .vehicle-line { color:#4e637f;font-weight:500;font-size:12px;margin-top:5px; }
.risk-issue .reason { font-size:12px;color:#7288a7; }
.source-count { text-align:right;font-size:12px;color:#7086a6;margin-top:10px; }
.hot,.card-detail { font-size:12px; }
.mini-table tfoot td,.mini-table tfoot td:last-child { font-size:12px;padding:9px 4px; }
.issue-top b,.risk-issue .issue-top b { font-size:13px; }
.issue-button p,.risk-issue p { font-size:12px;color:#5e7698;line-height:1.8; }
.evidence-panel { grid-column:1 / -1;min-width:0;width:100%;margin-top:8px;border:1px solid #dfe7f5;border-radius:15px;background:#fff;scroll-margin-top:18px; }
.evidence-panel>header { padding:20px 22px;border-bottom:1px solid #e8eef7;display:flex;justify-content:space-between;gap:16px;align-items:center; }
.evidence-panel>header span { font-size:12px;color:#6e809a; }
.evidence-panel h3 { font-size:18px;margin:5px 0 0; }
.evidence-content { padding:22px; }
.evidence-content h4 { font-size:14px;margin:0 0 10px; }
.detail-grid { display:grid;grid-template-columns:1fr 1.3fr;gap:25px; }
.detail-block { background:#f8faff;border:1px solid #e7eef9;border-radius:10px;padding:16px; }
.detail-block p { font-size:13px;color:#627695;line-height:1.9;margin:0; }
.big-number { font-size:29px;color:#3a65ff;display:block;font-weight:650;margin:8px 0; }
.big-number small { font-size:14px; }
.formula { background:#fffaf0;border:1px solid #f2e5ca;border-radius:8px;color:#917a53;padding:13px;font-size:13px;line-height:1.9;margin-top:12px; }
.locate-invoice { margin-top:12px;font-size:12px; }
.evidence-table { border-collapse:collapse;width:100%;font-size:14px;line-height:1.7; }
.evidence-table th { text-align:left;font-weight:500;color:#637b9a;background:#f2f6fc; }
.evidence-table td,.evidence-table th { padding:9px 8px;border:1px solid #e6ebf2;overflow-wrap:anywhere; }
.evidence-table .highlight { background:#fff6e8;box-shadow:inset 3px 0 #e6ad55; }
.evidence-table .selected { background:#edf3ff;box-shadow:inset 3px 0 #4b7bec; }
.context-note { font-size:12px;color:#6b809e;line-height:1.9;margin:14px 0 0; }
.full-source { margin-top:18px;border:1px solid #e2e9f2;border-radius:8px;overflow:hidden; }
.full-source summary { padding:10px 12px;background:#f7f9fd;font-size:12px;color:#587291;cursor:pointer; }
.full-source img { display:block;width:100%;height:auto; }
.ai-link b { width:26px;height:26px; }

#settlement-card .card-body { grid-template-columns:minmax(0,1.18fr) 28px minmax(0,1fr); }
.material,.analysis { padding:16px; }
.issue-button p,.risk-issue p,.risk-issue .vehicle-line,.issue-top b,.risk-issue .issue-top b,.advice p,.follow-link,.alarm-row,.alarm-row b,.idle-source { font-size:14px;line-height:1.7; }
.card-detail,.hot,.material-note,.source-link,.source-link span,.section-label small,.metric em,.analysis-title span,.material-head small,.alarm-row small,.alarm-row>span,.screen-bottom,.screen-toolbar { font-size:12px; }
.material-head,.section-label,.risk-filters button { font-size:14px; }
.issue-top .status { font-size:12px; }
.price-pair span { font-size:12px; }
.image-zoom { display:block;width:100%;border:0;padding:0;background:none;cursor:zoom-in; }
.bill-sheet { position:relative;aspect-ratio:866 / 700;overflow:hidden;border:1px solid #dfe6ef; }
.bill-sheet .original-bill { position:absolute;top:0;left:0;width:274.827%;height:auto;max-width:none;transform:translateY(-4.803%); }
.monitor-original { position:relative;aspect-ratio:650 / 510;overflow:hidden; }
.monitor-original img { position:absolute;top:0;left:0;display:block;width:295.385%;height:auto;max-width:none;transform:translate(-52.0833%,-16.4654%); }
@container (max-width:760px) { .card-body,#settlement-card .card-body { grid-template-columns:1fr; }.ai-link { display:none; } }
@container (max-width:900px) { .detail-grid { grid-template-columns:1fr; } }
</style>
