<script setup>
// AI 经营首页演示卡：左侧运输业务与经营明细，右侧 AI 经营分析；数据为原型示例。
import { computed, ref } from 'vue'
import { ElButton } from 'element-plus'
import { modes, businessExperienceText } from '../business-card-data.js'

const emit = defineEmits(['detail', 'try'])
const activeMode = ref(modes[0].id)
const mode = computed(() => modes.find(item => item.id === activeMode.value))

// 环形图：按占比累加生成 conic-gradient
const ring = computed(() => {
  let start = 0
  const stops = mode.value.composition.items.map(item => {
    const end = start + item.share * 360
    const stop = `${item.color} ${start}deg ${end}deg`
    start = end
    return stop
  })
  return { background: `conic-gradient(${stops.join(',')})` }
})

const icons = {
  truck: 'M2 6h12v10H2zM14 9h4l3 4v3h-7M5.5 18.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zm12 0a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z',
  route: 'M5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 15a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6.2 15.4 10.8 8.6M13.4 8.4l4.2 3.8',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.8c2 .7 3.2 2.4 3.5 5.2',
  bars: 'M4 20V12M10 20V6M16 20V9M3 20h18',
  building: 'M4 21V4h10v17M14 9h6v12M7 8h2M7 12h2M7 16h2M3 21h18',
  cargo: 'M3 8l9-4 9 4v8l-9 4-9-4zM3 8l9 4 9-4M12 12v8',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  coins: 'M12 4c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 7v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5',
  wallet: 'M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm0 0 11-3v3M15 13h5',
  pie: 'M12 3a9 9 0 1 0 9 9h-9zM15 3.5A9 9 0 0 1 20.5 9H15z',
  trend: 'm3 17 6-6 4 4 8-8M15 7h6v6',
}
</script>

<template>
  <article id="business-card" class="biz-card" aria-label="AI 经营">
    <header class="biz-head">
      <div class="biz-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.bars" /></svg></div>
      <div class="biz-heading"><h3>AI 经营 <span class="hot-badge">热门</span></h3><p>每一单赚了多少、钱花在哪，算给你看</p></div>
      <button type="button" class="biz-detail" @click="emit('detail')">详情 ›</button>
    </header>

    <div class="biz-body">
      <!-- 左：运输业务与经营明细 -->
      <section class="subject-panel" :aria-label="mode.subject.title">
        <header class="subject-head">
          <h4><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.truck" /></svg>{{ mode.subject.title }}<span class="status">{{ mode.subject.status }}</span></h4>
          <span class="demo-tag">演示案例</span>
        </header>
        <ul class="subject-lines">
          <li v-for="line in mode.subject.lines" :key="line.text"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons[line.icon]" /></svg>{{ line.text }}<template v-if="line.extra"><i aria-hidden="true">|</i>{{ line.extra }}</template></li>
        </ul>
        <table class="ledger" :class="`cols-${mode.table.columns.length}`">
          <thead><tr><th v-for="col in mode.table.columns" :key="col">{{ col }}</th></tr></thead>
          <tbody>
            <tr v-for="row in mode.table.rows" :key="row.cells[0]" :class="row.kind">
              <td v-for="(cell, index) in row.cells" :key="index">
                <span v-if="index === 0" class="row-name"><i aria-hidden="true"></i>{{ cell }}</span>
                <template v-else>{{ cell }}</template>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <!-- 右：AI 经营分析 -->
      <section class="analysis-panel" aria-label="AI 经营分析">
        <header class="analysis-head"><h4><span aria-hidden="true">✦</span>AI 经营分析</h4><span class="source-tag">ⓘ 基于运单经营数据分析</span></header>
        <div class="metrics">
          <div v-for="metric in mode.metrics" :key="metric.label" class="metric">
            <svg viewBox="0 0 24 24" aria-hidden="true" :class="metric.icon"><path :d="icons[metric.icon]" /></svg>
            <div><label>{{ metric.label }}</label><strong>{{ metric.value }}<em v-if="metric.unit">{{ metric.unit }}</em></strong></div>
          </div>
        </div>
        <div class="analysis-grid">
          <section class="composition">
            <h5>{{ mode.composition.title }}</h5>
            <div class="composition-body">
              <div class="ring" :style="ring"><div><small>{{ mode.composition.centerLabel }}</small><b>{{ mode.composition.centerValue }}</b></div></div>
              <ul class="legend">
                <li v-for="item in mode.composition.items" :key="item.name"><i :style="{ background: item.color }"></i><span><b>{{ item.name }}</b><small>{{ item.shareText }}</small></span><strong>{{ item.amount }}<em>元</em></strong></li>
              </ul>
            </div>
          </section>
          <section class="insights">
            <h5><span aria-hidden="true">✦</span>AI 经营洞察</h5>
            <div v-for="item in mode.insights" :key="item.title" class="insight" :class="item.tone">
              <span class="insight-icon" aria-hidden="true">{{ item.tone === 'good' ? '↗' : '!' }}</span>
              <div><h6>{{ item.title }}</h6><p>{{ item.text }}</p></div>
            </div>
          </section>
        </div>
      </section>
    </div>

    <footer class="biz-foot">
      <div class="biz-modes" role="tablist" aria-label="经营分析维度">
        <button v-for="item in modes" :key="item.id" type="button" role="tab" :aria-selected="activeMode === item.id" :class="{ active: activeMode === item.id }" :data-business-mode="item.id" @click="activeMode = item.id">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons[item.icon]" /></svg>{{ item.name }}
        </button>
      </div>
      <ElButton type="primary" class="biz-try" data-experience="business" @click="emit('try', businessExperienceText())">体验 AI 经营　→</ElButton>
    </footer>
  </article>
</template>

<style scoped>
/* 卡片外壳与建单、调度、风控、结算卡一致 */
.biz-card { box-sizing:border-box;width:100%;min-width:0;container-type:inline-size;scroll-margin-top:24px;padding:24px;border:1px solid #fff;border-radius:18px;background:linear-gradient(135deg,#edf5ff,#f9fbff 40%,#fff);box-shadow:0 10px 25px #355e9d08,0 2px 5px #355e9d03;color:#243047; }
.biz-card * { box-sizing:border-box; }
.biz-card h3,.biz-card h4,.biz-card h5,.biz-card h6,.biz-card p,.biz-card ul { margin:0; }
.biz-card ul { padding:0;list-style:none; }
.biz-card button { font-family:inherit;cursor:pointer; }
.biz-card button:focus-visible { outline:2px solid #9ab4ff;outline-offset:2px; }
.biz-head { display:flex;align-items:center;gap:12px;margin-bottom:20px; }
.biz-icon { display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:12px;background:#dff5ee; }
.biz-icon svg { width:27px;height:27px;fill:none;stroke:#10aa7a;stroke-width:2.2;stroke-linecap:round; }
.biz-heading h3 { display:flex;align-items:center;gap:8px;font-size:22px;line-height:1.3; }
.hot-badge { padding:2px 6px;border-radius:5px;background:#e5eeff;color:#4377f4;font-size:12px;font-weight:500; }
.biz-heading p { margin-top:4px;font-size:14px;line-height:1.5;color:#66728b; }
.biz-detail { align-self:flex-start;margin-left:auto;padding:4px 0;border:0;background:none;color:#7a8aa4;font-size:12px;white-space:nowrap; }
.biz-detail:hover { color:#3a65ff; }
.biz-body { display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.65fr);gap:16px;align-items:stretch; }
.biz-card svg { fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round; }

/* 左：运输业务 */
.subject-panel,.analysis-panel { display:flex;flex-direction:column;gap:14px;min-width:0;padding:16px;border:1px solid #e3e9f5;border-radius:12px;background:#fff; }
.subject-head { display:flex;align-items:center;justify-content:space-between;gap:8px; }
.subject-head h4 { display:flex;align-items:center;gap:8px;font-size:16px;font-weight:700;white-space:nowrap; }
.subject-head h4 svg { width:22px;height:22px;color:#3a65ff; }
.status { padding:1px 8px;border-radius:999px;background:#e8f7ee;color:#16a34a;font-size:12px;font-weight:600; }
.demo-tag { padding:2px 10px;border-radius:999px;background:#f2f4f8;color:#7a8aa4;font-size:12px;white-space:nowrap; }
.subject-lines { display:flex;flex-direction:column;gap:8px; }
.subject-lines li { display:flex;align-items:center;gap:8px;color:#3d4558;font-size:14px;line-height:1.5;min-width:0; }
.subject-lines svg { flex:none;width:18px;height:18px;color:#8a93a6; }
.subject-lines i { color:#c8cdd6;font-style:normal; }
.ledger { width:100%;border-collapse:collapse;font-size:13px;line-height:1.5; }
.ledger th { padding:8px 10px;background:#f2f5fa;color:#3d4558;font-weight:600;text-align:right;white-space:nowrap; }
.ledger td { padding:7px 10px;border-top:1px solid #eef1f6;color:#3d4558;text-align:right;white-space:nowrap; }
.ledger th:first-child,.ledger td:first-child { text-align:left; }
.row-name { display:inline-flex;align-items:center;gap:8px; }
.row-name i { flex:none;width:6px;height:6px;border-radius:50%;background:#c3cad6; }
.ledger .revenue .row-name i { width:10px;height:10px;border-radius:3px;background:#3a7bf6; }
.ledger .cost { background:#f5f7fb; }
.ledger .cost td { font-weight:700;color:#243047; }
.ledger .cost .row-name i { width:10px;height:10px;border:1.5px solid #3a7bf6;background:#fff; }
.ledger .sub .row-name { padding-left:4px; }
.ledger .profit { background:#eef3ff; }
.ledger .profit td { padding:10px;font-size:15px;font-weight:700;color:#2f5bd8; }
.ledger .profit .row-name { color:#243047; }
.ledger .profit .row-name i { width:12px;height:12px;border-radius:2px;background:linear-gradient(90deg,#3a7bf6 30%,transparent 30% 40%,#3a7bf6 40% 70%,transparent 70% 80%,#3a7bf6 80%); }

/* 右：AI 经营分析 */
.analysis-head { display:flex;align-items:center;gap:10px; }
.analysis-head h4 { display:flex;align-items:center;gap:6px;color:#2f5bd8;font-size:16px;font-weight:700;white-space:nowrap; }
.analysis-head h4 span,.insights h5 span { color:#3a65ff; }
.source-tag { padding:2px 10px;border-radius:999px;background:#eaf1ff;color:#3a65ff;font-size:12px;white-space:nowrap; }
.metrics { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px; }
.metric { display:flex;align-items:center;gap:8px;min-width:0;padding:12px 10px;border-radius:10px;background:#f5f8fd; }
.metric svg { flex:none;width:24px;height:24px;color:#3a65ff; }
.metric svg.trend { color:#16a34a; }
.metric label { display:block;color:#3d4558;font-size:13px;white-space:nowrap; }
.metric strong { color:#2f5bd8;font-size:18px;line-height:1.3;white-space:nowrap; }
.metric em { margin-left:3px;color:#3d4558;font-size:12px;font-style:normal;font-weight:400; }
.analysis-grid { display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:12px;flex:1; }
.composition,.insights { display:flex;flex-direction:column;gap:12px;min-width:0;padding:14px;border:1px solid #eef1f6;border-radius:10px; }
.composition h5,.insights h5 { display:flex;align-items:center;gap:6px;font-size:15px;font-weight:700; }
.insights h5 { color:#2f5bd8; }
.composition-body { display:flex;align-items:center;gap:12px;flex:1; }
.ring { display:grid;place-items:center;flex:none;width:112px;height:112px;border-radius:50%; }
.ring > div { display:grid;place-items:center;width:80px;height:80px;border-radius:50%;background:#fff;text-align:center; }
.ring small { display:block;color:#5b6475;font-size:11px; }
.ring b { display:block;font-size:17px; }
.legend { display:flex;flex-direction:column;flex:1;min-width:0; }
.legend li { display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #f0f2f6; }
.legend li:last-child { border-bottom:0; }
.legend i { flex:none;width:10px;height:10px;border-radius:2px; }
.legend span { flex:1;min-width:0; }
.legend span b { display:block;font-size:13px;font-weight:600; }
.legend span small { display:block;color:#8a93a6;font-size:11px;white-space:nowrap; }
.legend strong { font-size:14px;white-space:nowrap; }
.legend em { margin-left:2px;color:#5b6475;font-size:11px;font-style:normal;font-weight:400; }
.insight { display:flex;gap:10px;padding-top:10px;border-top:1px solid #f0f2f6; }
.insight-icon { display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:6px;font-size:15px;font-weight:800; }
.insight.good .insight-icon { background:#e8f7ee;color:#16a34a; }
.insight.warn .insight-icon { background:#fff1e6;color:#f97316; }
.insight h6 { margin:0 0 2px;font-size:14px;font-weight:700; }
.insight.good h6 { color:#15803d; }
.insight.warn h6 { color:#ea580c; }
.insight p { color:#5b6475;font-size:12px;line-height:1.6; }

.biz-foot { display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:20px;padding-top:16px;border-top:1px solid #e7eef9; }
.biz-modes { display:flex;gap:8px; }
.biz-modes button { display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:0;border-radius:8px;background:transparent;color:#5b6475;font-size:14px;white-space:nowrap; }
.biz-modes svg { width:18px;height:18px; }
.biz-modes .active { background:#e5eeff;color:#3a65ff;font-weight:600; }
.biz-try { height:36px;padding:8px 16px;border-radius:8px;font-size:14px;--el-button-bg-color:#3a65ff;--el-button-border-color:#3a65ff; }

@container (max-width:1080px) { .metrics { grid-template-columns:repeat(2,minmax(0,1fr)); } .analysis-grid { grid-template-columns:1fr; } }
@container (max-width:820px) { .biz-body { grid-template-columns:1fr; } }
@container (max-width:640px) { .biz-foot { flex-wrap:wrap; } .composition-body { flex-direction:column; } }
</style>
