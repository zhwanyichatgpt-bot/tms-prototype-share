<script setup>
// 仅整理真实的一条用车需求；未提供运力，车辆保持待选。
import { ref } from 'vue'
import { ElButton, ElDialog } from 'element-plus'
import { dispatchExperience, originalMessage, roadNeed } from '../dispatch-card-data.js'
defineProps({ scene: { type: Object, required: true } })
const emit = defineEmits(['try'])
const mapVisible = ref(true)
const dialogVisible = ref(false)
const detailMode = ref('plan')
function showDetail(mode) { detailMode.value = mode; dialogVisible.value = true }
</script>

<template>
  <article id="dispatch-card" class="dispatch-card" aria-label="AI 公路调度">
    <header class="dispatch-head">
      <div class="dispatch-icon"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 6h14v13H3zM17 11h4l4 5v3h-8M3 19h2m4 0h10m4 0h2"/><circle cx="7" cy="20" r="2.3"/><circle cx="21" cy="20" r="2.3"/></svg></div>
      <div class="dispatch-heading"><h3>AI 调度 <span>热门</span></h3><p>用车需求整理成计划，装卸信息一目了然</p></div>
      <button type="button" class="dispatch-detail" @click="showDetail('plan')">详情 ›</button>
    </header>
    <div class="dispatch-body">
      <section class="dispatch-input" aria-label="客户用车需求">
        <h4><i></i>客户用车需求 <small>1 条</small></h4>
        <div class="source-bubble"><pre>{{ originalMessage }}</pre></div>
      </section>
      <div class="dispatch-ai" aria-hidden="true"><span>Ai</span><b>→</b></div>
      <section class="dispatch-output" aria-label="AI 调度结果">
        <div v-show="mapVisible" id="dispatch-result-map" class="route-overview" aria-label="需求装卸线路">
          <h4>调度计划</h4><p class="route-name">{{ roadNeed.route }}</p>
          <div class="route-stops"><div><i>装</i><strong>{{ roadNeed.loading }}</strong><p>广西壮族自治区崇左市扶绥县<br>山圩镇那利路12号</p></div><span class="route-arrow" aria-hidden="true">→</span><div><i>卸</i><strong>{{ roadNeed.unloading }}</strong><p>崇左市江州区中泰产业园经南六路</p></div></div>
        </div>
        <nav class="result-routes" aria-label="调度结果线路"><span>山圩—广迪</span><button type="button" class="toggle-map" :aria-expanded="mapVisible" aria-controls="dispatch-result-map" @click="mapVisible = !mapVisible">{{ mapVisible ? '收起线路⌃' : '展开线路⌄' }}</button></nav>
        <div class="dispatch-metrics"><div><small>用车需求</small><b>1 <em>条</em></b></div><div><small>需求货量</small><b>约 {{ roadNeed.tons }} <em>吨</em></b></div><div><small>装货时间</small><b class="pickup">{{ roadNeed.pickup }}</b></div></div>
        <div class="dispatch-plan"><h4>单次用车安排</h4><table class="daily-table" aria-label="单次用车安排"><thead><tr><th>车辆</th><th>货物</th><th>数量</th><th>装货时间</th></tr></thead><tbody><tr><td><span class="pending-vehicle">{{ roadNeed.vehicle }}</span></td><td>{{ roadNeed.cargo }}</td><td>约{{ roadNeed.tons }}吨</td><td>{{ roadNeed.pickup }}</td></tr></tbody></table><p class="plan-note">车辆资料尚未提供，车辆待选。</p></div>
        <button type="button" class="source-more" @click="showDetail('sources')">查看完整需求 ›</button>
      </section>
    </div>
    <footer class="dispatch-foot"><span class="active-mode">公路调度</span><ElButton class="dispatch-try" type="primary" @click="emit('try', dispatchExperience)">体验 AI 调度　→</ElButton></footer>
  </article>
  <ElDialog v-model="dialogVisible" :title="detailMode === 'sources' ? '客户用车需求' : '山圩—广迪 · 用车安排'" class="dispatch-expanded" width="960px" append-to-body destroy-on-close>
    <pre v-if="detailMode === 'sources'" class="full-message">{{ originalMessage }}</pre>
    <dl v-else class="plan-fields"><div><dt>装货地</dt><dd>{{ roadNeed.loading }} · 广西壮族自治区崇左市扶绥县山圩镇那利路12号</dd></div><div><dt>卸货地</dt><dd>{{ roadNeed.unloading }} · 崇左市江州区中泰产业园经南六路</dd></div><div><dt>货物 / 数量</dt><dd>{{ roadNeed.cargo }} · 约{{ roadNeed.tons }}吨</dd></div><div><dt>装货时间</dt><dd>{{ roadNeed.pickup }}</dd></div><div><dt>装货电话</dt><dd>15678179133</dd></div><div><dt>收货联系人</dt><dd>覃壮鹏 · 13197719279</dd></div><div><dt>货物尺寸</dt><dd>1220×3050、1220×2440 · 高3米左右</dd></div><div><dt>车辆</dt><dd>{{ roadNeed.vehicle }}</dd></div></dl>
    <template #footer><ElButton @click="dialogVisible = false">关闭</ElButton><ElButton type="primary" @click="dialogVisible = false; emit('try', dispatchExperience)">体验 AI 调度 →</ElButton></template>
  </ElDialog>
</template>

<style scoped>
.dispatch-card { box-sizing:border-box;grid-column:1 / -1;min-width:0;width:100%;padding:24px;border:1px solid #e6edf9;border-radius:18px;background:linear-gradient(145deg,#edf5ff,#fff 65%);box-shadow:0 2px 12px rgb(31 38 51 / 4%);color:#1f2633;scroll-margin-top:24px;container-type:inline-size; }
.dispatch-card * { box-sizing:border-box; }
.dispatch-card button { font-family:inherit;cursor:pointer; }
.dispatch-card button:focus-visible { outline:2px solid #3a65ff;outline-offset:2px; }
.dispatch-card h3,.dispatch-card h4,.dispatch-card p { margin:0; }
.dispatch-head { display:flex;align-items:center;gap:12px;margin-bottom:20px; }
.dispatch-icon { display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:12px;background:#e2f5ed; }
.dispatch-icon svg { width:27px;height:27px;stroke:#18a46c;stroke-width:1.7;fill:none;stroke-linecap:round;stroke-linejoin:round; }
.dispatch-icon circle { fill:#e2f5ed; }
.dispatch-heading { min-width:0; }
.dispatch-heading h3 { display:flex;align-items:center;gap:8px;font-size:22px;line-height:1.3; }
.dispatch-heading h3 span { font-size:12px;font-weight:400;color:#3a65ff;background:#e5edff;padding:2px 6px;border-radius:5px; }
.dispatch-heading p { margin-top:4px;font-size:14px;color:#66728b;line-height:1.5; }
.dispatch-detail { margin-left:auto;align-self:flex-start;border:0;background:none;color:#6b7487;font-size:12px;padding:4px 0;white-space:nowrap; }
.dispatch-body { display:grid;grid-template-columns:minmax(0,1fr) 28px minmax(0,1.18fr);gap:16px;align-items:start; }
.dispatch-input,.dispatch-output { min-width:0;padding:16px;border:1px solid #e0e9ff;border-radius:11px;background:#fff; }
.dispatch-input h4 { display:flex;align-items:center;gap:6px;font-size:14px;line-height:1.5; }
.dispatch-input h4 i { width:7px;height:7px;border-radius:50%;background:#16a66b; }
.dispatch-input h4 small { margin-left:auto;font-size:12px;color:#71819c;font-weight:400; }
.source-bubble { font-size:14px;line-height:1.65;margin-top:12px;padding:12px;background:#f3f8f6;border-radius:3px 9px 9px;color:#445166; }
.source-bubble pre,.full-message { margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;line-height:1.65; }
.dispatch-ai { align-self:center;display:flex;flex-direction:column;align-items:center;gap:8px;color:#a8bdff; }
.dispatch-ai span { display:grid;place-items:center;width:28px;height:28px;border:2px solid white;border-radius:50%;background:#3a65ff;color:white;font-size:12px;font-style:italic; }
.dispatch-ai b { font-size:20px;font-weight:400; }
.route-overview { padding:16px;border-radius:8px;background:#f4f8ff; }
.route-overview h4 { font-size:16px;color:#3566e7; }
.route-name { margin-top:6px!important;font-size:14px;color:#627695; }
.route-stops { display:grid;grid-template-columns:minmax(0,1fr) 20px minmax(0,1fr);gap:8px;align-items:center;margin-top:18px; }
.route-stops i { display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#16a477;color:#fff;font-style:normal;font-size:12px;margin-bottom:8px; }
.route-stops>div:last-child i { background:#e89b3c; }
.route-stops strong { display:block;font-size:14px;line-height:1.5;overflow-wrap:anywhere; }
.route-stops p { font-size:12px;color:#6e819e;line-height:1.6;margin-top:4px!important; }
.route-arrow { font-size:20px;color:#8aa7de; }
.result-routes { display:flex;justify-content:space-between;gap:8px;padding:12px 0;font-size:12px;color:#5275bf; }
.toggle-map { border:0;background:none;color:#71819c;font-size:12px;padding:0; }
.dispatch-metrics { display:grid;grid-template-columns:1fr 1fr 1.6fr;gap:8px; }
.dispatch-metrics>div { padding:12px;background:#f4f7ff;border-radius:8px; }
.dispatch-metrics small { display:block;font-size:12px;color:#71819c;margin-bottom:8px; }
.dispatch-metrics b { font-size:24px;color:#3a65ff; }
.dispatch-metrics em { font-size:12px;font-style:normal;font-weight:400; }
.dispatch-metrics .pickup { font-size:14px;line-height:1.5; }
.dispatch-plan { margin-top:18px; }
.dispatch-plan h4 { font-size:14px;margin-bottom:10px; }
.daily-table { width:100%;border-collapse:collapse;font-size:14px;line-height:1.6; }
.daily-table th,.daily-table td { border:1px solid #e1e7f3;padding:10px 8px;text-align:left; }
.daily-table th { color:#627695;background:#f5f7fb;font-weight:400; }
.pending-vehicle { white-space:nowrap;color:#b77922;background:#fff4df;padding:3px 5px;border-radius:4px; }
.plan-note { margin-top:10px!important;font-size:12px;color:#7b87a0;line-height:1.6; }
.source-more { display:block;margin-top:16px;padding:12px 0 0;width:100%;border:0;border-top:1px solid #edf0f5;background:none;color:#3a65ff;font-size:12px;text-align:left; }
.dispatch-foot { display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:20px;padding-top:16px;border-top:1px solid #e8eef9; }
.active-mode { padding:7px 9px;border:1px solid #dce7ff;border-radius:7px;font-size:12px;color:#3566f6;background:#e9f0ff; }
.dispatch-try { font-size:14px;height:36px;border-radius:8px;background:#3a65ff;border-color:#3a65ff; }
.full-message { font-size:14px;padding:16px;background:#f4f8f6;border-radius:8px; }
.plan-fields { margin:0;font-size:14px; }
.plan-fields>div { display:flex;gap:16px;margin-bottom:12px;line-height:1.7; }
.plan-fields dt { flex:none;width:100px;color:#7b87a0; }
.plan-fields dd { margin:0; }
@container (max-width:760px) { .dispatch-body { grid-template-columns:1fr; }.dispatch-ai { display:none; } }
</style>
<style>.dispatch-expanded.el-dialog { max-width:calc(100vw - 40px); }</style>
