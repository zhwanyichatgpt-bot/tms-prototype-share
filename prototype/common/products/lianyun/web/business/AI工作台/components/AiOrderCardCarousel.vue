<script setup>
// 2026-12-10 轮播版对照留档，当前首页不引用；三帧截图见 outputs/2026-12-10-AI建单卡片原型验收。
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import billPhoto from '../assets/home-scenes/order-bill-demo.png'

defineProps({ scene: { type: Object, required: true } })
const emit = defineEmits(['detail', 'try', 'own'])

const originalText = '申请：2026年6月8日，申请拉运巴隆图9号特大块，采购数量3000吨，采购单价355元/吨（矿价），货物指定到站地址：海勒斯壕站台，公司余款：2480000元，本次用款：1280000元，余款：1200000元'
const trips = [
  { id: '01', time: '08:00' },
  { id: '02', time: '10:00' },
  { id: '03', time: '14:00' },
]
const frames = [
  {
    id: 'text', source: '粘贴进来的原话', type: '托运单',
    progress: 'AI 已填好 3 项，你只需补 4 项',
    from: '?', to: '海勒斯壕站台', goods: '巴隆图9号特大块', quantity: '3000吨',
    missing: '还差 4 项：发货地、收货人及电话、装车时间、运价',
    judgments: ['AI 识别：355元/吨是矿价，没当运价', '余款、用款为财务信息，已忽略'],
    material: originalText,
  },
  {
    id: 'table', source: '线下发货表', type: '运输计划',
    progress: 'AI 已生成 3 个车次，你只需补 2 类信息',
    from: '北山煤场', to: '东河货场', goods: '原煤', quantity: '600吨',
    missing: '各车次还需补：收货人及电话、运价',
    judgments: ['合并单元格已拆成单条计划'],
    material: '发货计划表（示例）：2026年6月9日，北山煤场 → 东河货场，原煤。车次01：200吨，08:00；车次02：200吨，10:00；车次03：200吨，14:00。收货人及电话、运价待补。',
  },
  {
    id: 'photo', source: '客户拍来的提单', type: '托运单',
    progress: 'AI 已填好 3 项，泊位留待核对',
    from: '起点待补', to: '终点待补', goods: '原煤', quantity: '600吨',
    missing: '还需补充线路；泊位待核',
    judgments: ['泊位看不清，已标待核，没有乱填'],
    material: '发货提单（照片识别示例）：企业华*能源，货品原煤，吨位600吨，航次闽*货2608，泊位看不清。起点和终点待补。',
  },
]

const root = ref(null)
const index = ref(0)
const frame = computed(() => frames[index.value])
const inView = ref(false)
const hovered = ref(false)
const focused = ref(false)
const expanded = ref(false)
const pressed = ref(false)
const pageVisible = ref(true)
const paused = computed(() => !inView.value || hovered.value || focused.value || expanded.value || pressed.value || !pageVisible.value)
let timer
let observer
let pointerStart = null

function schedule() {
  clearTimeout(timer)
  if (!paused.value) timer = setTimeout(() => changeFrame(1), 6000)
}
function changeFrame(direction) {
  index.value = (index.value + direction + frames.length) % frames.length
  expanded.value = false
}
watch([paused, index], schedule)

function startDrag(event) {
  if (event.button !== 0 || event.target.closest('button')) return
  pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId }
  pressed.value = true
  event.currentTarget.setPointerCapture(event.pointerId)
}
function endDrag(event) {
  if (!pointerStart || pointerStart.id !== event.pointerId) return
  const dx = event.clientX - pointerStart.x
  const dy = event.clientY - pointerStart.y
  if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.2) changeFrame(dx < 0 ? 1 : -1)
  cancelDrag()
}
function cancelDrag() {
  pointerStart = null
  pressed.value = false
}
function leaveFocus(event) {
  focused.value = root.value?.contains(event.relatedTarget) ?? false
}
function syncVisibility() { pageVisible.value = !document.hidden }

onMounted(() => {
  syncVisibility()
  observer = new IntersectionObserver(([entry]) => { inView.value = entry.isIntersecting && entry.intersectionRatio >= .4 }, { threshold: [0, .4] })
  observer.observe(root.value)
  document.addEventListener('visibilitychange', syncVisibility)
})
onUnmounted(() => {
  clearTimeout(timer)
  observer?.disconnect()
  document.removeEventListener('visibilitychange', syncVisibility)
})
</script>

<template>
  <article ref="root" class="order-card" :class="{ 'is-dormant': !inView || !pageVisible }" aria-label="AI 建单"
    @mouseenter="hovered = true" @mouseleave="hovered = false" @focusin="focused = true" @focusout="leaveFocus">
    <header class="order-head">
      <div class="order-name"><img :src="scene.image" alt="" /><h3>{{ scene.name }}</h3></div>
      <button type="button" class="order-link" @click="emit('detail')">全部建单能力 ›</button>
    </header>
    <div class="order-intro">
      <div><h4>随手发就能建单</h4><p>{{ scene.slogan }}</p></div>
      <small class="order-usage">{{ scene.usage }} <span>示例 · Mock</span></small>
    </div>
    <p class="order-abilities">
      <span v-for="ability in scene.abilities" :key="ability.name || ability">{{ ability.name || ability }}<sup v-if="ability.badge">{{ ability.badge }}</sup></span>
    </p>

    <section class="order-carousel" tabindex="0" role="region" aria-roledescription="轮播" aria-label="建单材料与单据成果，可左右拖拽或按方向键切换"
      @keydown.left.prevent="changeFrame(-1)" @keydown.right.prevent="changeFrame(1)"
      @pointerdown="startDrag" @pointerup="endDrag" @pointercancel="cancelDrag" @lostpointercapture="cancelDrag" @dragstart.prevent>
      <div :key="frame.id" class="order-comparison" :data-frame="frame.id">
        <section class="order-source">
          <header><h5>{{ frame.source }}</h5><small>示例数据 · Mock</small></header>
          <div v-if="frame.id === 'text'" class="source-text">
            <p :class="{ clamped: !expanded }">申请：2026年6月8日，申请拉运<mark class="cargo">巴隆图9号特大块</mark>，采购数量<mark class="quantity">3000吨</mark>，采购单价355元/吨（矿价），货物指定到站地址：<mark class="destination">海勒斯壕站台</mark>，公司余款：2480000元，本次用款：1280000元，余款：1200000元</p>
            <button type="button" class="order-link source-expand" :aria-expanded="expanded" @click="expanded = !expanded">{{ expanded ? '收起原话' : '展开完整原话' }}</button>
          </div>
          <div v-else-if="frame.id === 'table'" class="source-table">
            <h6>发货计划表</h6><p>2026年6月9日</p>
            <table aria-label="发货计划表，三条各200吨">
              <thead><tr><th>发货地</th><th>到站</th><th>货物</th><th>车次</th><th>数量</th><th>装车时间</th></tr></thead>
              <tbody><tr v-for="(trip, row) in trips" :key="trip.id">
                <td v-if="row === 0" rowspan="3">北山煤场</td>
                <td v-if="row === 0" rowspan="3"><mark class="destination">东河货场</mark></td>
                <td v-if="row === 0" rowspan="3"><mark class="cargo">原煤</mark></td>
                <td>{{ trip.id }}</td><td><mark class="quantity">200吨</mark></td><td>{{ trip.time }}</td>
              </tr></tbody>
            </table>
            <p class="table-missing">收货人及电话：—　运价：—</p>
          </div>
          <div v-else class="source-photo">
            <!-- 复用已确认设计稿中的虚构提单照片，不重新生成客户资料。 -->
            <svg viewBox="73 362 687 377" role="img" aria-label="Mock 发货提单照片：华*能源，原煤600吨，航次闽*货2608，泊位模糊">
              <image :href="billPhoto" width="1672" height="941" />
            </svg>
          </div>
        </section>

        <section class="order-document" :aria-label="`${frame.type}草稿`">
          <header><h5>{{ frame.type }}</h5><span class="draft-status">草稿待确认</span></header>
          <div class="document-content">
            <p class="document-progress">{{ frame.progress }}</p>
            <div class="document-route reveal" style="--step: 1">
              <span :class="{ unknown: frame.id !== 'table' }">{{ frame.from }}<small v-if="frame.id === 'text'">起点待补</small></span>
              <span class="route-arrow">→</span><mark v-if="frame.id !== 'photo'" class="destination">{{ frame.to }}</mark><span v-else class="unknown">{{ frame.to }}</span>
            </div>
            <p class="document-goods reveal" style="--step: 2"><mark class="cargo">{{ frame.goods }}</mark><span>·</span><mark class="quantity">{{ frame.quantity }}</mark><small v-if="frame.id === 'table'">· 3个车次</small></p>
            <div v-if="frame.id === 'table'" class="document-trips reveal" style="--step: 3">
              <span>6月9日</span><div v-for="trip in trips" :key="trip.id"><b>车次{{ trip.id }}</b><span>200吨 · {{ trip.time }}</span></div>
            </div>
            <p v-if="frame.id === 'photo'" class="document-voyage reveal" style="--step: 3">航次 <mark class="destination">闽*货2608</mark></p>
            <p class="document-missing">{{ frame.missing }}</p>
            <div class="document-judgments reveal" style="--step: 4"><p v-for="judgment in frame.judgments" :key="judgment"><i>AI</i>{{ judgment }}</p></div>
            <p class="document-trust">AI 只填草稿，核对后再发布</p>
          </div>
        </section>
      </div>
    </section>
    <div class="order-dots" role="img" :aria-label="`第${index + 1}帧，共3帧`"><span v-for="(_, dot) in frames" :key="dot" :class="{ current: dot === index }" /></div>
    <footer class="order-footer">
      <el-button type="primary" @click="emit('try', `请根据以下示例资料生成${frame.type}草稿，缺失内容标为待补：\n${frame.material}`)">用这份资料试建单 →</el-button>
      <el-button @click="emit('own')">换成我的资料</el-button>
    </footer>
  </article>
</template>

<style scoped>
/* 仅建单卡占首行；场景网格和其他卡片沿用 AiHome 原样式。 */
.order-card { grid-column: 1 / -1; grid-row: 1; display: flex; flex-direction: column; gap: 12px; min-width: 0; padding: 20px 24px 16px; border: 1px solid #eef1f6; border-radius: 18px; background: linear-gradient(180deg, #eaf2ff 0, #fff 120px); box-shadow: 0 2px 12px rgb(31 38 51 / 4%); color: #1f2633; }
.order-head, .order-name, .order-intro, .order-source > header, .order-document > header { display: flex; align-items: center; gap: 10px; }
.order-head, .order-intro { justify-content: space-between; }
.order-name img { width: 28px; height: 28px; object-fit: contain; }
.order-name h3 { margin: 0; font-size: 16px; }
.order-link { padding: 0; border: 0; background: transparent; color: #2f6bff; font: inherit; font-size: 12px; cursor: pointer; }
.order-link:hover { text-decoration: underline; }
.order-intro h4 { margin: 0 0 4px; font-size: 20px; line-height: 1.4; }
.order-intro p { margin: 0; font-size: 13px; line-height: 1.7; color: #6b7487; }
.order-usage { flex: none; color: #6b7487; font-size: 12px; }
.order-usage span { display: inline-block; margin-left: 8px; padding-left: 8px; border-left: 1px solid #dfe4ec; color: #8a93a6; }
.order-abilities { display: flex; gap: 8px; flex-wrap: wrap; margin: 0; color: #5b6475; font-size: 12px; }
.order-abilities > span { padding: 4px 10px; border-radius: 999px; background: #eef4ff; }
.order-abilities sup { margin-left: 4px; padding: 0 3px; border-radius: 3px; background: #ff5b5b; color: white; font-size: 9px; }
.order-carousel { touch-action: pan-y; cursor: grab; border-radius: 12px; }
.order-carousel:active { cursor: grabbing; }
.order-carousel:focus-visible { outline: 2px solid #2f6bff; outline-offset: 4px; }
.order-comparison { display: grid; grid-template-columns: minmax(0, .92fr) minmax(0, 1.08fr); gap: 16px; height: 360px; }
.order-source, .order-document { min-width: 0; min-height: 0; border-radius: 12px; overflow: auto; }
.order-source { background: #f7f9fc; border: 1px solid #eef1f6; }
.order-document { background: #fff; border: 1px solid #dfe5f2; box-shadow: 0 4px 12px rgb(47 107 255 / 6%); }
.order-source > header, .order-document > header { height: 40px; padding: 0 16px; border-bottom: 1px solid #eef1f6; }
.order-source > header { justify-content: space-between; }
.order-source h5, .order-document h5 { margin: 0; font-size: 14px; }
.order-source header small { color: #8a93a6; font-size: 11px; }
.draft-status { padding: 2px 7px; border-radius: 5px; color: #b7791f; background: #fff8eb; font-size: 11px; }
.source-text { padding: 16px; }
.source-text > p { margin: 0; font-size: 14px; line-height: 2; overflow-wrap: anywhere; }
.source-text .clamped { display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
.source-expand { display: block; margin-top: 12px; }
mark { padding: 2px 4px; border-radius: 4px; color: inherit; background: var(--highlight); }
.cargo { --highlight: #e3eeff; }
.quantity { --highlight: #dcf5f1; }
.destination { --highlight: #eeebff; }
.source-text mark, .source-table mark { animation: highlight .35s both; animation-delay: .2s; }
.source-text .quantity, .source-table .quantity { animation-delay: .55s; }
.source-text .destination, .source-table .destination { animation-delay: .9s; }
.source-table { padding: 12px; }
.source-table h6 { margin: 0; text-align: center; font-size: 16px; }
.source-table > p { margin: 4px 0 12px; text-align: center; color: #6b7487; font-size: 12px; }
.source-table table { width: 100%; border-collapse: collapse; font-size: 12px; line-height: 1.6; }
.source-table th, .source-table td { padding: 8px 3px; border: 1px solid #dfe4ec; text-align: center; }
.source-table th { font-weight: 500; background: #eef1f6; }
.source-table mark { padding: 2px; }
.source-table .table-missing { margin: 12px 0 0; text-align: left; }
.source-photo { padding: 12px; }
.source-photo svg { display: block; width: 100%; max-height: 252px; border-radius: 8px; }
.document-content { padding: 12px 16px; display: flex; flex-direction: column; gap: 12px; }
.document-content p { margin: 0; }
.document-progress { font-size: 12px; color: #6b7487; }
.document-route { display: flex; align-items: center; gap: 12px; min-height: 38px; font-size: 24px; font-weight: 700; line-height: 1.4; }
.document-route > span, .document-route mark { min-width: 0; overflow-wrap: anywhere; }
.document-route .route-arrow { flex: none; color: #8a93a6; font-size: 20px; font-weight: 400; }
.document-route .unknown { color: #8a93a6; font-size: 20px; }
.document-route small { display: block; font-size: 11px; font-weight: 400; }
.document-goods { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 16px; font-weight: 700; line-height: 1.5; }
.document-goods small { font-size: 13px; font-weight: 400; color: #6b7487; }
.document-trips { display: flex; gap: 8px; align-items: stretch; font-size: 12px; }
.document-trips > span { align-self: center; color: #6b7487; white-space: nowrap; }
.document-trips > div { display: flex; flex: 1; flex-direction: column; gap: 4px; padding: 8px; background: #f7f9fc; border-radius: 8px; white-space: nowrap; }
.document-trips b { font-weight: 500; }
.document-voyage { font-size: 13px; color: #5b6475; }
.document-missing { color: #7c8599; font-size: 12px; line-height: 1.6; }
.document-judgments { display: flex; flex-wrap: wrap; gap: 6px; }
.document-judgments p { display: flex; align-items: baseline; gap: 6px; padding: 6px 8px; border-radius: 8px; background: #eef4ff; color: #2f6bff; font-size: 13px; line-height: 1.5; }
.document-judgments i { flex: none; font-size: 10px; font-style: normal; font-weight: 700; }
.document-trust { color: #8a93a6; font-size: 11px; }
.order-dots { display: flex; justify-content: center; align-items: center; gap: 6px; height: 8px; }
.order-dots span { width: 6px; height: 6px; border-radius: 50%; background: #dfe4ec; }
.order-dots .current { background: #2f6bff; }
.order-footer { display: flex; gap: 8px; padding-top: 12px; border-top: 1px solid #eef1f6; }
.order-footer :deep(.el-button) { margin-left: 0; font-size: 13px; }
.order-footer :deep(.el-button--primary) { --el-button-bg-color: #2f6bff; --el-button-border-color: #2f6bff; }
.reveal { animation: field-in .35s both; animation-delay: calc(var(--step) * .25s); }
.is-dormant .reveal, .is-dormant mark { animation-play-state: paused; }
@keyframes highlight { from { background: transparent; } to { background: var(--highlight); } }
@keyframes field-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
@container (max-width: 900px) {
  .order-card { padding: 16px; }
  .order-intro { align-items: flex-start; gap: 8px; flex-wrap: wrap; }
  .document-route { font-size: 20px; }
  .document-content { padding: 12px; gap: 10px; }
  .document-trips { flex-wrap: wrap; }
  .document-trips > span { flex-basis: 100%; }
  .source-table { overflow-x: auto; }
  .source-table table { min-width: 340px; }
}
@container (max-width: 620px) {
  .order-comparison { grid-template-columns: 1fr; height: auto; }
  .order-source, .order-document { min-height: 240px; }
}
@media (prefers-reduced-motion: reduce) {
  .reveal, .source-text mark, .source-table mark { animation: none; }
}
</style>
