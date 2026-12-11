<script setup>
// AI 调度首页演示卡：左侧客户用车需求，右侧 AI 调度方案（车辆时间轴）；数据为原型示例。
import { computed, ref } from 'vue'
import { ElButton } from 'element-plus'
import { originalMessage, need, timeline, modes, dispatchExperienceText } from '../dispatch-schedule-data.js'

const emit = defineEmits(['detail', 'try'])
const activeMode = ref(modes[0].id)
const mode = computed(() => modes.find(item => item.id === activeMode.value))
const span = timeline.end - timeline.start
const pos = hour => `${((hour - timeline.start) / span) * 100}%`
const barStyle = bar => ({ left: pos(bar.from), width: `${((bar.to - bar.from) / span) * 100}%` })

const icons = {
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h2M12 14h2M16 14h0M8 17h2M12 17h2',
  swap: 'M4 8h14l-3-3M20 16H6l3 3',
  layers: 'm12 3 9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5',
  truck: 'M2 6h12v10H2zM14 9h4l3 4v3h-7M5.5 18.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zm12 0a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z',
  route: 'M6 7h9a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h9M5 7a1.5 1.5 0 1 0 0 .1M19 19a1.5 1.5 0 1 0 0 .1',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 2',
  trend: 'm3 17 6-6 4 4 8-8M15 7h6v6',
}
</script>

<template>
  <article id="dispatch-card" class="dispatch-card" aria-label="AI 调度">
    <header class="dc-head">
      <div class="dc-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.truck" /></svg></div>
      <div class="dc-heading"><h3>AI 调度 <span class="hot-badge">热门</span></h3><p>客户要发货，从自己的车里挑出最合适的一辆</p></div>
      <button type="button" class="dc-detail" @click="emit('detail')">详情 ›</button>
    </header>

    <div class="dc-body">
      <!-- 左：客户用车需求 -->
      <section class="need-panel" aria-label="客户用车需求">
        <h4><span class="wechat" aria-hidden="true"><i></i><i></i></span>客户用车需求</h4>
        <pre class="need-text">{{ originalMessage }}</pre>
      </section>

      <span class="dc-ai" aria-hidden="true">Ai</span>

      <!-- 右：AI 调度方案 -->
      <section class="plan-panel" :aria-label="mode.title">
        <header class="plan-head">
          <h4>{{ mode.title }}<small>（AI 推荐）</small></h4>
          <span class="plan-date">用车日期 {{ need.date }}</span>
          <span class="plan-status" style="margin-left:auto"><i aria-hidden="true">✓</i>{{ mode.status }}</span>
        </header>
        <div class="metrics">
          <div v-for="metric in mode.metrics" :key="metric.label" class="metric" :class="metric.tone">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons[metric.icon]" /></svg>
            <div><label>{{ metric.label }}</label><strong>{{ metric.value }}<em v-if="metric.unit">{{ metric.unit }}</em></strong></div>
          </div>
        </div>

        <div v-if="mode.view === 'gantt'" class="gantt" role="table" aria-label="车辆时间安排">
          <div class="gantt-row gantt-header" role="row">
            <span role="columnheader">候选车辆</span>
            <div class="track" role="columnheader"><b v-for="tick in timeline.ticks" :key="tick" :style="{ left: pos(tick) }">{{ String(tick).padStart(2, '0') }}:00</b></div>
          </div>
          <div v-for="row in mode.rows" :key="row.plate" class="gantt-row" role="row">
            <span class="plate" role="cell"><span><b>{{ row.plate }}</b><small>{{ row.model }} · {{ row.driver }}</small></span><em v-if="row.badge" class="row-badge" :class="{ good: row.badge === '推荐' }">{{ row.badge }}</em></span>
            <div class="track" role="cell">
              <i v-for="tick in timeline.ticks" :key="tick" class="grid-line" :style="{ left: pos(tick) }"></i>
              <i class="pickup-line" :style="{ left: pos(need.pickup) }" aria-hidden="true"></i>
              <span v-for="bar in row.bars" :key="bar.from" class="bar" :class="[bar.color, { muted: bar.muted, back: bar.back, fresh: bar.fresh }]" :style="barStyle(bar)" :title="bar.text">{{ bar.text }}</span>
            </div>
          </div>
        </div>

        <table v-else class="load-table" aria-label="车辆装载安排">
          <thead><tr><th>车辆</th><th>司机</th><th>车型</th><th>核载</th><th>本单货量</th><th class="rate-col">装载率</th></tr></thead>
          <tbody>
            <tr v-for="row in mode.rows" :key="row.plate">
              <td><span class="plate"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.truck" /></svg>{{ row.plate }}<em v-if="row.badge" class="row-badge good">{{ row.badge }}</em></span></td>
              <td>{{ row.driver }}</td><td>{{ row.model }}</td><td>{{ row.capacity }} 吨</td><td>约 {{ row.load }} 吨</td>
              <td class="rate-col"><span class="rate-cell"><span class="rate-bar"><i :class="row.color" :style="{ width: row.rate + '%' }"></i></span><b :class="{ low: row.rate < 60 }">{{ row.rate }}%</b></span></td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>

    <footer class="dc-foot">
      <div class="dc-modes" role="tablist" aria-label="调度能力">
        <button v-for="item in modes" :key="item.id" type="button" role="tab" :aria-selected="activeMode === item.id" :class="{ active: activeMode === item.id }" :data-dispatch-mode="item.id" @click="activeMode = item.id">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons[item.icon]" /></svg>{{ item.name }}
        </button>
      </div>
      <ElButton type="primary" class="dc-try" data-experience="dispatch" @click="emit('try', dispatchExperienceText)">体验 AI 调度　→</ElButton>
    </footer>
  </article>
</template>

<style scoped>
/* 卡片外壳与建单、风控、结算卡一致 */
.dispatch-card { box-sizing:border-box;width:100%;min-width:0;container-type:inline-size;scroll-margin-top:24px;padding:24px;border:1px solid #fff;border-radius:18px;background:linear-gradient(135deg,#edf5ff,#f9fbff 40%,#fff);box-shadow:0 10px 25px #355e9d08,0 2px 5px #355e9d03;color:#243047; }
.dispatch-card * { box-sizing:border-box; }
.dispatch-card h3,.dispatch-card h4,.dispatch-card p { margin:0; }
.dispatch-card button { font-family:inherit;cursor:pointer; }
.dispatch-card button:focus-visible { outline:2px solid #9ab4ff;outline-offset:2px; }
.dc-head { display:flex;align-items:center;gap:12px;margin-bottom:20px; }
.dc-icon { display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:12px;background:#dff5ee; }
.dc-icon svg { width:27px;height:27px;fill:none;stroke:#10aa7a;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round; }
.dc-heading h3 { display:flex;align-items:center;gap:8px;font-size:22px;line-height:1.3; }
.hot-badge { padding:2px 6px;border-radius:5px;background:#e5eeff;color:#4377f4;font-size:12px;font-weight:500; }
.dc-heading p { margin-top:4px;font-size:14px;line-height:1.5;color:#66728b; }
.dc-detail { align-self:flex-start;margin-left:auto;padding:4px 0;border:0;background:none;color:#7a8aa4;font-size:12px;white-space:nowrap; }
.dc-detail:hover { color:#3a65ff; }
.dc-body { display:grid;grid-template-columns:minmax(240px,.75fr) 28px minmax(0,2.25fr);gap:16px;align-items:stretch; }

/* 左：客户用车需求 */
.need-panel { display:flex;flex-direction:column;gap:12px;min-width:0;padding:16px;border:1px solid #e3e9f5;border-radius:12px;background:#f7f9fc; }
.need-panel h4 { display:flex;align-items:center;gap:10px;font-size:16px;font-weight:700; }
.wechat { position:relative;flex:none;width:26px;height:20px; }
.wechat i { position:absolute;border-radius:50%;background:#2fbf4f; }
.wechat i:first-child { left:0;top:0;width:17px;height:14px; }
.wechat i:last-child { right:0;bottom:0;width:14px;height:12px;background:#58cf6f;border:1.5px solid #f7f9fc; }
.need-text { flex:1;margin:0;padding:14px 16px;border-radius:8px;background:#fff;color:#243047;font:inherit;font-size:14px;line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere; }
.dc-ai { align-self:center;display:grid;place-items:center;width:32px;height:32px;margin-left:-4px;border-radius:50%;background:linear-gradient(135deg,#4b8dff,#2f5bff);color:#fff;font-size:13px;font-weight:800;font-style:italic;box-shadow:0 4px 12px rgb(58 101 255 / 30%); }

/* 右：调度方案 */
.plan-panel { display:flex;flex-direction:column;gap:14px;min-width:0;padding:16px;border:1px solid #e3e9f5;border-radius:12px;background:#fff; }
.plan-head { display:flex;align-items:center;justify-content:space-between;gap:8px; }
.plan-head h4 { padding-left:8px;border-left:3px solid #3a65ff;color:#2f5bd8;font-size:16px;font-weight:700;line-height:1.2;white-space:nowrap; }
.plan-head small { font-size:13px;font-weight:600; }
.plan-status { display:inline-flex;align-items:center;gap:6px;color:#16a34a;font-size:13px;font-weight:600;white-space:nowrap; }
.plan-status i { display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#16a34a;color:#fff;font-size:11px;font-style:normal; }
.metrics { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px; }
.metric { display:flex;align-items:center;gap:10px;min-width:0;padding:12px;border-radius:10px;background:#f5f8fd; }
.metric svg { flex:none;width:26px;height:26px;fill:none;stroke:#3a65ff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round; }
.metric.green svg { stroke:#16a34a; }
.metric label { display:block;color:#3d4558;font-size:13px;white-space:nowrap; }
.metric strong { font-size:22px;line-height:1.25;white-space:nowrap; }
.metric.green strong { color:#16a34a; }
.metric em { margin-left:4px;color:#3d4558;font-size:13px;font-style:normal;font-weight:400; }

.gantt { display:flex;flex-direction:column;flex:1;border:1px solid #e8edf5;border-radius:8px;overflow:hidden;font-size:13px; }
.gantt-row:not(.gantt-header) { flex:1; }
.gantt-row { display:grid;grid-template-columns:200px minmax(0,1fr);min-height:44px;border-top:1px solid #eef1f6; }
.gantt-header { min-height:36px;border-top:0;background:#f5f7fa;font-weight:600;color:#3d4558; }
.gantt-row > span { display:flex;align-items:center;justify-content:center;gap:6px;border-right:1px solid #eef1f6;white-space:nowrap; }
.gantt-row > .plate { justify-content:space-between;padding:6px 10px; }
.gantt-row > .plate b { display:block;font-size:13px; }
.gantt-row > .plate small { display:block;color:#8a93a6;font-size:11px; }
.row-badge { flex:none;padding:1px 6px;border-radius:4px;background:#f5f7fa;color:#8a93a6;font-size:11px;font-style:normal; }
.row-badge.good { background:#e8f7ee;color:#16a34a; }
.load-table .row-badge { margin-left:4px; }
.load-table th:first-child,.load-table td:first-child { padding-left:24px;text-align:left; }
.plan-date { padding:2px 8px;border-radius:6px;background:#f5f7fa;color:#5b6475;font-size:12px;white-space:nowrap; }
.pickup-line { position:absolute;top:0;bottom:0;width:0;border-left:1.5px dashed #3a65ff;opacity:.5; }
.plate svg { width:16px;height:16px;fill:none;stroke:#3a65ff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round; }
.track { position:relative;min-width:0; }
.gantt-header .track b { position:absolute;top:50%;transform:translate(-50%,-50%);font-weight:600;white-space:nowrap; }
.grid-line { position:absolute;top:0;bottom:0;width:1px;background:#f0f2f6; }
.bar { position:absolute;top:50%;height:28px;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;padding:0 4px;border-radius:5px;color:#fff;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
.bar.blue { background:#4a8cf7; } .bar.gray { background:#e6eaf1;color:#5b6475; }
.bar.fresh { box-shadow:0 3px 8px rgb(58 101 255 / 30%);font-weight:600; }
.bar.muted { opacity:.35; }
.bar.back { border:1.5px dashed rgb(255 255 255 / 85%);box-shadow:0 2px 6px rgb(31 38 51 / 12%); }

.load-table { width:100%;border-collapse:collapse;border:1px solid #e8edf5;font-size:13px;text-align:center; }
.load-table th { padding:9px 6px;background:#f5f7fa;color:#3d4558;font-weight:600;white-space:nowrap; }
.load-table td { height:56px;padding:0 6px;border-top:1px solid #eef1f6;white-space:nowrap; }
.load-table .plate { display:inline-flex;align-items:center;gap:6px; }
.rate-col { width:32%; }
.rate-cell { display:flex;align-items:center;gap:8px;padding:0 12px; }
.rate-bar { flex:1;height:8px;border-radius:4px;background:#eef1f6;overflow:hidden; }
.rate-bar i { display:block;height:100%;border-radius:4px; }
.rate-bar .blue { background:#4a8cf7; } .rate-bar .gray { background:#b8c2d3; }
.load-table b { width:36px;color:#16a34a;text-align:right; }
.load-table b.low { color:#8a93a6; }

.dc-foot { display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:20px;padding-top:16px;border-top:1px solid #e7eef9; }
.dc-modes { display:flex;gap:8px; }
.dc-modes button { display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:0;border-radius:8px;background:transparent;color:#5b6475;font-size:14px;white-space:nowrap; }
.dc-modes svg { width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round; }
.dc-modes .active { background:#e5eeff;color:#3a65ff;font-weight:600; }
.dc-try { height:36px;padding:8px 16px;border-radius:8px;font-size:14px;--el-button-bg-color:#3a65ff;--el-button-border-color:#3a65ff; }

@container (max-width:1120px) {
  .metrics { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .gantt-row { grid-template-columns:150px minmax(0,1fr); }
  .bar { font-size:11px; }
  .gantt-header .track b:nth-child(even) { display:none; }
  .load-table th:nth-child(2),.load-table td:nth-child(2),.load-table th:nth-child(3),.load-table td:nth-child(3) { display:none; }
}
@container (max-width:820px) { .dc-body { grid-template-columns:1fr; } .dc-ai { display:none; } }
@container (max-width:640px) { .dc-foot { flex-wrap:wrap; } }
</style>
