<script setup>
// AI 结算首页演示卡：左侧客户线下对账单，右侧 AI 对账结果；数据为原型示例。
import { computed, ref } from 'vue'
import { ElButton, ElImageViewer } from 'element-plus'
import { invoice } from '../evidence-card-data.js'
import { bill, modes, settlementExperienceText } from '../settlement-card-data.js'

const emit = defineEmits(['detail', 'try'])
const activeMode = ref(modes[0].id)
const mode = computed(() => modes.find(item => item.id === activeMode.value))
const previewImage = ref('')
const amount = value => Number(value).toFixed(2)
const lastColumnTone = text => text.startsWith('+') || text.includes('待') || text.includes('天') ? 'warn' : ''

const icons = {
  scale: 'M12 3v18M7 21h10M4 7h16M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0zM12 3a1 1 0 1 0 0 .1',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 12h6M10 16h6',
  cash: 'M3 7h18v12H3zM3 11h18M12 13.5c-1.2 0-2 .6-2 1.3s.8 1.2 2 1.2 2 .5 2 1.2-.8 1.3-2 1.3M12 12.5v1M12 18.5v1',
}
</script>

<template>
  <article id="settlement-card" class="settle-card" aria-label="AI 结算">
    <header class="settle-head">
      <div class="settle-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v5c0 4 16 4 16 0V5M4 10v5c0 4 16 4 16 0v-5M4 15v4c0 4 16 4 16 0v-4" /></svg></div>
      <div class="settle-heading"><h3>AI 结算 <span class="hot-badge">热门</span></h3><p>客户账单和系统运单逐条对，差在哪笔直接标出</p></div>
      <button type="button" class="settle-detail" @click="emit('detail')">详情 ›</button>
    </header>

    <div class="settle-body">
      <!-- 左：客户线下对账单 -->
      <section class="bill-panel" aria-label="客户线下对账单">
        <header class="panel-bar">
          <h4><span class="excel" aria-hidden="true">X</span>{{ bill.title }}</h4>
          <span class="offline-tag">线下账单（示例）</span>
        </header>
        <div class="bill-sheet" role="button" tabindex="0" aria-label="放大查看原始对账单" @click="previewImage = invoice.sourceImage" @keydown.enter.prevent="previewImage = invoice.sourceImage">
          <p class="sheet-title">{{ bill.title }}</p>
          <table class="sheet-table">
            <thead><tr><th>序号</th><th>装货日期</th><th>物流路线</th><th>车牌号</th><th>承运物品名称</th><th>单位</th><th>数量</th><th>结算单价<br>(元)</th><th>结算含税金额<br>(元)</th></tr></thead>
            <tbody>
              <tr v-for="row in bill.previewRows" :key="row[0]">
                <td>{{ row[0] }}</td><td><span class="date-long">{{ row[1].replace(/^(\d{4})-0?(\d+)-0?(\d+)$/, '$1年$2月$3日') }}</span><span class="date-short">{{ row[1].replace(/^\d{4}-0?(\d+)-0?(\d+)$/, '$1/$2') }}</span></td><td>{{ row[2] }}</td><td>{{ row[3] }}</td><td>{{ row[4] }}</td><td>{{ row[6] }}</td><td>{{ row[7] ?? '/' }}</td><td>{{ row[8] ?? '/' }}</td><td>{{ amount(row[9]) }}</td>
              </tr>
              <tr class="ellipsis"><td v-for="index in 9" :key="index">…</td></tr>
              <tr class="sum"><td>合计</td><td v-for="index in 7" :key="index" class="blank"></td><td>{{ bill.totalAmount.replace(/,/g, '') }}</td></tr>
            </tbody>
          </table>
          <p class="sheet-sign"><span>承运方（盖章）：{{ bill.carrier }}</span><span>托运方（盖章）：{{ bill.shipper }}</span></p>
        </div>
      </section>

      <!-- 右：AI 结果 -->
      <section class="result-panel" :aria-label="mode.title">
        <header class="result-head">
          <h4>{{ mode.title }}</h4>
          <span class="demo-tag">ⓘ 演示数据</span>
          <span class="result-badge">{{ mode.badge }}</span>
        </header>
        <div class="metrics">
          <div v-for="metric in mode.metrics" :key="metric.label" class="metric" :class="metric.tone">
            <span class="metric-icon" aria-hidden="true">
              <svg v-if="metric.icon === 'doc'" viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM9 10h7M9 14h7M9 18h4" /><path d="m14 18 2 2 4-4" /></svg>
              <svg v-else-if="metric.icon === 'check'" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></svg>
              <svg v-else viewBox="0 0 24 24"><path d="M12 3 2 20h20zM12 10v4M12 17v.5" /></svg>
            </span>
            <div><label>{{ metric.label }}</label><strong>{{ metric.value }}<em>{{ metric.unit }}</em></strong></div>
          </div>
        </div>
        <h5 class="table-title">{{ mode.tableTitle }}</h5>
        <table class="diff-table">
          <thead><tr><th v-for="(col, index) in mode.columns" :key="col" :class="{ warn: index === mode.columns.length - 1 && activeMode === 'recon' }">{{ col }}</th></tr></thead>
          <tbody>
            <tr v-for="row in mode.rows" :key="row[0]">
              <td v-for="(cell, index) in row" :key="index" :class="index === row.length - 1 ? lastColumnTone(cell) : ''">
                <span v-if="activeMode === 'recon' && index === 2" class="item-tag">{{ cell }}</span>
                <template v-else>{{ cell }}</template>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="advice">
          <span class="spark" aria-hidden="true">✦</span>
          <div><h5>AI 处理建议</h5><p>{{ mode.advice }}</p></div>
        </div>
      </section>
    </div>

    <footer class="settle-foot">
      <div class="settle-modes" role="tablist" aria-label="结算能力">
        <button v-for="item in modes" :key="item.id" type="button" role="tab" :aria-selected="activeMode === item.id" :class="{ active: activeMode === item.id }" :data-settle-mode="item.id" @click="activeMode = item.id">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons[item.icon]" /></svg>{{ item.name }}
        </button>
      </div>
      <ElButton type="primary" class="settle-try" data-experience="settlement" @click="emit('try', settlementExperienceText())">体验 AI 结算　→</ElButton>
    </footer>
  </article>
  <ElImageViewer v-if="previewImage" :url-list="[previewImage]" teleported @close="previewImage = ''" />
</template>

<style scoped>
/* 卡片外壳与建单、调度、风控卡一致 */
.settle-card { box-sizing:border-box;width:100%;min-width:0;container-type:inline-size;scroll-margin-top:24px;padding:24px;border:1px solid #fff;border-radius:18px;background:linear-gradient(135deg,#edf5ff,#f9fbff 40%,#fff);box-shadow:0 10px 25px #355e9d08,0 2px 5px #355e9d03;color:#243047; }
.settle-card * { box-sizing:border-box; }
.settle-card h3,.settle-card h4,.settle-card h5,.settle-card p { margin:0; }
.settle-card button { font-family:inherit;cursor:pointer; }
.settle-card button:focus-visible,.bill-sheet:focus-visible { outline:2px solid #9ab4ff;outline-offset:2px; }
.settle-head { display:flex;align-items:center;gap:12px;margin-bottom:20px; }
.settle-icon { display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:12px;background:#dff5ee; }
.settle-icon svg { width:27px;height:27px;fill:none;stroke:#10aa7a;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round; }
.settle-heading h3 { display:flex;align-items:center;gap:8px;font-size:22px;line-height:1.3; }
.hot-badge { padding:2px 6px;border-radius:5px;background:#e5eeff;color:#4377f4;font-size:12px;font-weight:500; }
.settle-heading p { margin-top:4px;font-size:14px;line-height:1.5;color:#66728b; }
.settle-detail { align-self:flex-start;margin-left:auto;padding:4px 0;border:0;background:none;color:#7a8aa4;font-size:12px;white-space:nowrap; }
.settle-detail:hover { color:#3a65ff; }
.settle-body { display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:stretch; }

/* 左：线下对账单 */
.bill-panel,.result-panel { display:flex;flex-direction:column;min-width:0;border:1px solid #e3e9f5;border-radius:12px;background:#fff; }
.bill-panel { padding:16px;gap:12px; }
.panel-bar { display:flex;align-items:center;justify-content:space-between;gap:8px; }
.panel-bar h4 { display:flex;align-items:center;gap:8px;font-size:16px;font-weight:700;white-space:nowrap; }
.excel { display:grid;place-items:center;width:22px;height:24px;border-radius:3px;background:#18864d;color:#fff;font-size:13px;font-weight:800; }
.offline-tag { padding:3px 10px;border-radius:999px;background:#eaf1ff;color:#3a65ff;font-size:12px;white-space:nowrap; }
.bill-sheet { flex:1;border:1px solid #d6dce6;border-radius:4px;background:#fff;cursor:zoom-in;overflow:hidden; }
.sheet-title { padding:8px;border-bottom:1px solid #d6dce6;font-size:14px;font-weight:700;text-align:center; }
.sheet-table { width:100%;border-collapse:collapse;font-size:12px;line-height:1.4;text-align:center; }
.sheet-table th { padding:6px 4px;border:1px solid #9cb8ea;background:#5b8de8;color:#fff;font-weight:500;font-size:11px; }
.sheet-table td { padding:7px 4px;border:1px solid #e1e5ec;color:#243047;white-space:nowrap; }
.sheet-table .ellipsis td { padding:4px;color:#5b6475; }
.sheet-table .sum td { padding:10px 4px;font-weight:700; }
.sheet-table .sum td:first-child { text-align:left;padding-left:8px; }
.sheet-table .sum .blank { border-left:0;border-right:0; }
.date-short { display:none; }
.sheet-sign { display:flex;justify-content:space-between;gap:12px;padding:10px 10px;font-size:12px;color:#5b6475; }
.sheet-sign span { white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }

/* 右：AI 对账结果 */
.result-panel { gap:12px;padding:16px; }
.result-head { display:flex;align-items:center;gap:8px; }
.result-head h4 { padding-left:8px;border-left:3px solid #3a65ff;color:#2f5bd8;font-size:16px;font-weight:700;line-height:1.2;white-space:nowrap; }
.demo-tag { padding:2px 8px;border-radius:999px;background:#eaf1ff;color:#3a65ff;font-size:12px;white-space:nowrap; }
.result-badge { margin-left:auto;padding:2px 10px;border-radius:6px;background:#f5f7fa;color:#5b6475;font-size:12px;white-space:nowrap; }
.metrics { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px; }
.metric { display:flex;align-items:center;gap:12px;min-width:0;padding:12px;border-radius:10px;background:#f5f8fd; }
.metric.orange { background:linear-gradient(90deg,#fff3ec,#fffaf6); }
.metric-icon { display:grid;place-items:center;flex:none;width:32px;height:32px; }
.metric-icon svg { width:28px;height:28px;fill:none;stroke:#3a65ff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round; }
.metric.orange .metric-icon svg { stroke:#f04d1a; }
.metric label { display:block;color:#3d4558;font-size:13px;white-space:nowrap; }
.metric strong { color:#3a65ff;font-size:24px;line-height:1.2; }
.metric.orange strong { color:#f04d1a; }
.metric em { margin-left:4px;color:#3d4558;font-size:13px;font-style:normal;font-weight:400; }
.table-title { font-size:15px;font-weight:700; }
.diff-table { width:100%;border-collapse:collapse;border:1px solid #e8edf5;border-radius:8px;font-size:13px;line-height:1.5;text-align:center; }
.diff-table th { padding:8px 6px;background:#f5f7fa;color:#3d4558;font-weight:600;white-space:nowrap; }
.diff-table th.warn { color:#f04d1a; }
.diff-table td { padding:9px 6px;border-top:1px solid #eef1f6;color:#243047;white-space:nowrap; }
.diff-table td.warn { color:#f04d1a;font-weight:600; }
.item-tag { display:inline-block;padding:1px 10px;border-radius:4px;background:#ffeedd;color:#e56a00; }
.advice { display:flex;gap:12px;flex:1;padding:14px 16px;border-radius:10px;background:linear-gradient(90deg,#eef3ff,#f6f9ff); }
.spark { flex:none;color:#3a65ff;font-size:22px;line-height:1; }
.advice h5 { margin-bottom:4px;color:#2f5bd8;font-size:15px;font-weight:700; }
.advice p { color:#3d4558;font-size:13px;line-height:1.7; }

.settle-foot { display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:20px;padding-top:16px;border-top:1px solid #e7eef9; }
.settle-modes { display:flex;gap:8px; }
.settle-modes button { display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:0;border-radius:8px;background:transparent;color:#5b6475;font-size:14px;white-space:nowrap; }
.settle-modes svg { width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round; }
.settle-modes .active { background:#e5eeff;color:#3a65ff;font-weight:600; }
.settle-try { height:36px;padding:8px 16px;border-radius:8px;font-size:14px;--el-button-bg-color:#3a65ff;--el-button-border-color:#3a65ff; }

@container (max-width:1120px) { .sheet-table th:nth-child(5),.sheet-table td:nth-child(5),.sheet-table th:nth-child(6),.sheet-table td:nth-child(6) { display:none; } .date-long { display:none; } .date-short { display:inline; } .sheet-table td,.sheet-table th { padding-left:3px;padding-right:3px; } .sheet-sign { flex-direction:column;gap:2px; } .metric { gap:8px;padding:10px; } .metric strong { font-size:20px; } }
@container (max-width:820px) { .settle-body { grid-template-columns:1fr; } }
@container (max-width:640px) { .metrics { grid-template-columns:1fr; } .settle-foot { flex-wrap:wrap; } }
</style>
