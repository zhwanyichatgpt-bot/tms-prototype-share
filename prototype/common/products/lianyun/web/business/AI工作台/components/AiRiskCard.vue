<script setup>
// AI 风控首页演示卡：左侧模拟至简管车在途监控界面，右侧为 AI 风险分析；数据为原型示例。
import { computed, ref } from 'vue'
import { ElButton } from 'element-plus'
import { screen, metrics, modes, riskExperienceText } from '../risk-card-data.js'

const emit = defineEmits(['detail', 'try'])
const activeMode = ref(modes[0].id)
const mode = computed(() => modes.find(item => item.id === activeMode.value))
const highlightPlates = computed(() => mode.value.vehicles.split('、'))

// 线性图标路径
const icons = {
  wheel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3.5 10.5h5.6M14.9 10.5h5.6M12 15v6',
  truck: 'M2 6h12v10H2zM14 9h4l3 4v3h-7M2 16h1.5m4 0H16m3.5 0H21M5.5 18.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm12 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  siren: 'M6 18v-6a6 6 0 0 1 12 0v6M4 18h16v3H4zM12 2v2M4.2 5.2l1.4 1.4M19.8 5.2l-1.4 1.4M10 12a2 2 0 0 1 2-2',
}
</script>

<template>
  <article id="risk-card" class="risk-card" aria-label="AI 风控">
    <header class="risk-head">
      <div class="risk-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 8 3.5v6c0 5.2-3.4 9-8 10.5-4.6-1.5-8-5.3-8-10.5v-6z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg></div>
      <div class="risk-heading"><h3>AI 风控 <span class="hot-badge">热门</span></h3><p>报警再多，先告诉你该先处理哪辆车</p></div>
      <button type="button" class="risk-detail" @click="emit('detail')">详情 ›</button>
    </header>

    <div class="risk-body">
      <!-- 左：至简管车在途监控界面（原型模拟） -->
      <section class="monitor" aria-label="至简管车在途监控">
        <div class="monitor-main">
          <aside class="monitor-side">
            <div class="side-tabs"><span class="active">组织架构</span><span>分组</span></div>
            <div class="side-filters"><span v-for="item in screen.statusFilters" :key="item">{{ item }}</span></div>
            <div class="side-search">请输入车牌号/司机/组织/设备编码</div>
            <ul class="side-fleets">
              <li v-for="fleet in screen.fleets" :key="fleet.name" :class="{ total: fleet.total }">
                <i class="check" aria-hidden="true"></i><b>{{ fleet.name }}</b><small>({{ fleet.count }}) {{ fleet.percent }}%</small>
                <span v-if="!fleet.total" class="bar" :style="{ background: fleet.color }"></span>
              </li>
            </ul>
            <ul class="side-vehicles">
              <li v-for="car in screen.vehicles" :key="car.plate">
                <p><i class="check" aria-hidden="true"></i><b>{{ car.plate }}</b> | {{ car.driver }}</p>
                <p class="moving">行驶中：{{ car.speed }}</p>
                <p class="stamp">{{ car.time }}</p>
              </li>
            </ul>
          </aside>
          <div class="monitor-map">
            <div class="map-tools"><span v-for="tool in screen.tools" :key="tool">{{ tool }}</span><span class="replay">轨迹回放</span></div>
            <svg class="map-roads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path class="park" d="M6 20 C 14 14, 26 16, 28 26 S 18 40, 8 36 Z M78 44 C 88 40, 98 46, 96 58 S 82 66, 76 58 Z M60 70 C 66 66, 74 70, 72 78 S 62 82, 60 70 Z" />
              <path class="river" d="M0 44 C 10 46, 18 40, 26 44 S 38 54, 34 64 S 40 84, 52 100" />
              <path d="M0 80 C 14 74, 22 68, 30 62 S 40 56, 46 50 S 58 38, 64 32 S 78 20, 100 16" />
              <path d="M40 100 C 48 80, 54 66, 62 56 S 84 34, 100 28" />
              <path class="minor" d="M14 0 C 18 20, 22 40, 20 60 M64 32 C 56 24, 50 14, 48 0 M46 50 C 58 54, 70 62, 82 80 M80 0 C 76 10, 76 18, 78 24" />
                          </svg>
            <span v-for="marker in screen.mapMarkers" :key="marker.plate" class="map-marker" :class="{ hit: highlightPlates.includes(marker.plate) }" :style="{ left: marker.x + '%', top: marker.y + '%' }">
              <b>{{ marker.plate }}</b><i :style="{ transform: `rotate(${marker.angle}deg)` }"></i>
            </span>
            <span v-for="(cluster, index) in screen.mapClusters" :key="index" class="map-cluster" :style="{ left: cluster.x + '%', top: cluster.y + '%' }">{{ cluster.count }}</span>
            <div class="alarm-panel">
              <nav class="alarm-tabs"><span v-for="(tab, index) in screen.alarmTabs" :key="tab" :class="{ active: index === 0 }">{{ tab }}</span></nav>
              <div class="alarm-list">
                <div v-for="alarm in screen.alarms" :key="alarm.plate" class="alarm-item" :class="{ hit: alarm.group === activeMode || activeMode === 'alarm' }">
                  <p class="alarm-top"><b>{{ alarm.plate }}</b><span>{{ alarm.time }}</span></p>
                  <p class="alarm-meta">司机：{{ alarm.driver }} | {{ alarm.route }}</p>
                  <p class="alarm-type"><b>{{ alarm.type }}</b><i aria-hidden="true">!</i></p>
                  <p class="alarm-value">{{ alarm.label }} <em>{{ alarm.value }}</em> {{ alarm.extra }}</p>
                </div>
                <span class="alarm-more" aria-hidden="true">···</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 右：AI 风险分析 -->
      <section class="analysis" aria-label="AI 风险分析">
        <header class="analysis-head">
          <h4>AI 风险分析</h4>
          <span class="analysis-source">ⓘ 基于实时监控数据</span>
          <span class="analysis-range">近 24 小时</span>
        </header>
        <div class="metrics">
          <div v-for="metric in metrics" :key="metric.id" class="metric" :class="[metric.tone, { focus: metric.id === mode.metric }]">
            <span class="metric-icon" aria-hidden="true">
              <template v-if="metric.icon === 'alert'">!</template>
              <svg v-else-if="metric.icon === 'gauge'" viewBox="0 0 24 24"><path d="M4 16a8 8 0 1 1 16 0M12 16l4-5" /></svg>
              <template v-else-if="metric.icon === 'parking'">P</template>
              <template v-else>···</template>
            </span>
            <div><label>{{ metric.label }}</label><strong>{{ metric.value }}<em>条</em></strong></div>
          </div>
        </div>
        <div class="finding" role="status">
          <h5><span class="warn" aria-hidden="true">!</span>{{ mode.finding }}</h5>
          <p>涉及{{ activeMode === 'alarm' ? '类型' : '车辆' }}：{{ mode.vehicles }}</p>
          <p>风险说明：{{ mode.reason }}</p>
        </div>
        <div class="advice">
          <h5><span aria-hidden="true">✦</span>AI 处理建议</h5>
          <p v-for="text in mode.advice" :key="text"><i aria-hidden="true">✓</i>{{ text }}</p>
        </div>
      </section>
    </div>

    <footer class="risk-foot">
      <div class="risk-modes" role="tablist" aria-label="风控能力">
        <button v-for="item in modes" :key="item.id" type="button" role="tab" :aria-selected="activeMode === item.id" :class="{ active: activeMode === item.id }" :data-risk-mode="item.id" @click="activeMode = item.id">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icons[item.icon]" /></svg>{{ item.name }}
        </button>
      </div>
      <ElButton type="primary" class="risk-try" data-experience="risk" @click="emit('try', riskExperienceText())">体验 AI 风控　→</ElButton>
    </footer>
  </article>
</template>

<style scoped>
/* 卡片外壳与建单、调度、结算卡一致 */
.risk-card { box-sizing:border-box;width:100%;min-width:0;container-type:inline-size;scroll-margin-top:24px;padding:24px;border:1px solid #fff;border-radius:18px;background:linear-gradient(135deg,#edf5ff,#f9fbff 40%,#fff);box-shadow:0 10px 25px #355e9d08,0 2px 5px #355e9d03;color:#243047; }
.risk-card * { box-sizing:border-box; }
.risk-card h3,.risk-card h4,.risk-card h5,.risk-card p { margin:0; }
.risk-card button { font-family:inherit;cursor:pointer; }
.risk-card button:focus-visible { outline:2px solid #9ab4ff;outline-offset:2px; }
.risk-head { display:flex;align-items:center;gap:12px;margin-bottom:20px; }
.risk-icon { display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:12px;background:#dff5ee; }
.risk-icon svg { width:27px;height:27px;fill:none;stroke:#10aa7a;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round; }
.risk-heading h3 { display:flex;align-items:center;gap:8px;font-size:22px;line-height:1.3; }
.hot-badge { padding:2px 6px;border-radius:5px;background:#e5eeff;color:#4377f4;font-size:12px;font-weight:500; }
.risk-heading p { margin-top:4px;font-size:14px;line-height:1.5;color:#66728b; }
.risk-detail { align-self:flex-start;margin-left:auto;padding:4px 0;border:0;background:none;color:#7a8aa4;font-size:12px;white-space:nowrap; }
.risk-detail:hover { color:#3a65ff; }
.risk-body { display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:16px;align-items:stretch; }

/* 左：在途监控界面 */
.monitor { display:flex;flex-direction:column;min-width:0;border:1px solid #e3e9f5;border-radius:12px;background:#fff;overflow:hidden;font-size:12px;color:#3d4558; }
.monitor-main { display:grid;grid-template-columns:188px minmax(0,1fr);flex:1;min-height:0; }
.monitor-side { padding:8px;border-right:1px solid #e8eef8;background:#fff;overflow:hidden; }
.side-tabs { display:grid;grid-template-columns:1fr 1fr;margin-bottom:8px;border-bottom:1px solid #e8eef8;text-align:center; }
.side-tabs span { padding:6px 0;color:#7a8aa4; }
.side-tabs .active { color:#243047;font-weight:600;border-bottom:2px solid #3a65ff; }
.side-filters { display:flex;justify-content:space-between;margin-bottom:8px;font-size:11px;color:#5b6475; }
.side-filters span:first-child { color:#243047;font-weight:600; }
.side-search { margin-bottom:10px;padding:5px 6px;border:1px solid #e3e9f5;border-radius:4px;color:#a4adbd;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
.side-fleets,.side-vehicles { margin:0;padding:0;list-style:none; }
.side-fleets li { display:flex;align-items:center;gap:4px;margin-bottom:8px;font-size:11px;white-space:nowrap; }
.side-fleets b { font-weight:500;overflow:hidden;text-overflow:ellipsis; }
.side-fleets small { margin-left:auto;color:#7a8aa4;font-size:10px; }
.side-fleets .bar { flex:none;width:12px;height:5px;border-radius:3px; }
.check { flex:none;display:inline-block;width:10px;height:10px;border-radius:2px;background:#3a65ff;box-shadow:inset 0 0 0 2px #3a65ff,inset 0 0 0 3px #fff; }
.side-vehicles { margin-top:12px; }
.side-vehicles li { margin-bottom:10px;font-size:11px;line-height:1.6; }
.side-vehicles li p { display:flex;align-items:center;gap:4px; }
.side-vehicles .moving { padding-left:14px;color:#16a34a; }
.side-vehicles .stamp { padding-left:14px;color:#7a8aa4; }
.monitor-map { position:relative;min-height:400px;background:#eceff3;overflow:hidden; }
.map-tools { position:absolute;top:8px;left:8px;right:8px;z-index:2;display:flex;flex-wrap:wrap;gap:6px; }
.map-tools span { padding:3px 8px;border-radius:4px;background:#fff;color:#3d4558;font-size:11px;box-shadow:0 1px 3px rgb(31 38 51 / 8%); }
.map-tools .replay { background:#3a65ff;color:#fff; }
.map-roads { position:absolute;inset:0;width:100%;height:100%; }
.map-roads path { fill:none;stroke:#fff;stroke-width:7px;vector-effect:non-scaling-stroke;stroke-linecap:round; }
.map-roads .minor { stroke-width:3px;stroke:#fbfcfd; }
.map-roads .park { fill:#dcefdc;stroke:none; }
.map-roads .river { stroke:#c7def5;stroke-width:5px; }
.map-marker { position:absolute;z-index:1;display:flex;flex-direction:column;align-items:center;gap:6px;transform:translate(-50%,-100%); }
.map-marker b { padding:2px 6px;border-radius:3px;background:#fff;color:#243047;font-size:11px;font-weight:600;white-space:nowrap;box-shadow:0 2px 6px rgb(31 38 51 / 12%); }
.map-marker i { width:20px;height:8px;border-radius:2px;background:#22a34a;box-shadow:0 1px 2px rgb(0 0 0 / 15%); }
.map-marker.hit i { background:#e5484d; }
.map-marker.hit b { color:#e5484d;box-shadow:0 0 0 1px #f5b5b7,0 2px 6px rgb(229 72 77 / 18%); }
.map-cluster { position:absolute;z-index:1;display:grid;place-items:center;width:24px;height:24px;border:3px solid #c9d6ff;border-radius:50%;background:#3a65ff;color:#fff;font-size:11px;transform:translate(-50%,-50%); }
.alarm-panel { position:absolute;left:8px;right:8px;bottom:8px;z-index:2;border-radius:6px;background:#fff;box-shadow:0 4px 14px rgb(31 38 51 / 10%); }
.alarm-tabs { display:flex;gap:2px;padding:6px 8px 0;border-bottom:1px solid #eef1f6;white-space:nowrap;overflow:hidden; }
.alarm-tabs span { padding:5px 8px;border-radius:4px 4px 0 0;background:#f5f7fa;color:#5b6475;font-size:11px; }
.alarm-tabs .active { background:#fff;color:#243047;font-weight:600;box-shadow:inset 0 -2px #3a65ff; }
.alarm-list { display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) 20px;gap:6px;padding:8px; }
.alarm-item { min-width:0;padding:8px;border:1px solid #eef1f6;border-radius:6px;background:#fff;font-size:11px;line-height:1.6;transition:border-color .2s,background .2s; }
.alarm-item.hit { border-color:#f5c2c4;background:#fffafa; }
.alarm-top { display:flex;justify-content:space-between;gap:4px;white-space:nowrap; }
.alarm-top b { font-size:12px;color:#243047; }
.alarm-top span,.alarm-meta { color:#8a93a6;font-size:10px; }
.alarm-meta { white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
.alarm-type { display:flex;align-items:center;justify-content:space-between;margin-top:2px; }
.alarm-type b { font-size:12px;color:#243047; }
.alarm-type i { display:grid;place-items:center;width:15px;height:13px;background:#f97316;clip-path:polygon(50% 0,100% 100%,0 100%);color:#fff;font-size:9px;font-style:normal;font-weight:700;padding-top:2px; }
.alarm-value { color:#5b6475;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
.alarm-value em { color:#e5484d;font-style:normal; }
.alarm-more { align-self:center;display:grid;place-items:center;height:100%;border-radius:6px;background:#f5f7fa;color:#5b6475;font-weight:700; }

/* 右：AI 风险分析 */
.analysis { display:flex;flex-direction:column;gap:12px;min-width:0;padding:16px;border:1px solid #e3e9f5;border-radius:12px;background:#fff; }
.analysis-head { display:flex;align-items:center;gap:8px; }
.analysis-head h4 { padding-left:8px;border-left:3px solid #3a65ff;color:#2f5bd8;font-size:16px;font-weight:700;line-height:1.2;white-space:nowrap; }
.analysis-source { padding:2px 8px;border-radius:999px;background:#eaf1ff;color:#3a65ff;font-size:12px;white-space:nowrap; }
.analysis-range { margin-left:auto;padding:2px 8px;border-radius:6px;background:#f5f7fa;color:#5b6475;font-size:12px;white-space:nowrap; }
.metrics { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px; }
.metric { display:flex;align-items:center;gap:8px;min-width:0;padding:10px 8px;border:1px solid #eef1f6;border-radius:8px;background:#fff;transition:border-color .2s,box-shadow .2s; }
.metric.focus { border-color:#c9d8f5;box-shadow:0 4px 10px rgb(58 101 255 / 8%); }
.metric-icon { display:grid;place-items:center;flex:none;width:26px;height:26px;border-radius:50%;font-size:13px;font-weight:800; }
.metric-icon svg { width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round; }
.metric label { display:block;color:#3d4558;font-size:12px;white-space:nowrap; }
.metric strong { font-size:20px;line-height:1.2; }
.metric em { margin-left:2px;color:#3d4558;font-size:12px;font-style:normal;font-weight:400; }
.metric.red .metric-icon { background:#e5484d;color:#fff; } .metric.red strong { color:#e5484d; }
.metric.orange .metric-icon { border:2px solid #f59e0b;color:#f59e0b; } .metric.orange strong { color:#f97316; }
.metric.blue .metric-icon { border:2px solid #3a65ff;color:#3a65ff; } .metric.blue strong { color:#3a65ff; }
.metric.gray .metric-icon { background:#eaf1ff;color:#3a65ff;font-size:11px; } .metric.gray strong { color:#243047; }
.finding { display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:8px;background:linear-gradient(90deg,#fff0f0,#fff6f6); }
.finding h5 { display:flex;align-items:center;gap:8px;margin-bottom:4px;color:#e5484d;font-size:16px;font-weight:700; }
.warn { display:grid;place-items:center;width:20px;height:18px;padding-top:3px;background:#e5484d;clip-path:polygon(50% 0,100% 100%,0 100%);color:#fff;font-size:11px;font-weight:800; }
.finding p { padding-left:28px;color:#3d4558;font-size:14px;line-height:1.6; }
.advice { display:flex;flex-direction:column;gap:8px;flex:1;padding:12px 14px;border-radius:8px;background:#f7f9fd; }
.advice h5 { display:flex;align-items:center;gap:8px;color:#2f5bd8;font-size:15px;font-weight:700; }
.advice h5 span { color:#3a65ff; }
.advice p { display:flex;align-items:flex-start;gap:8px;color:#3d4558;font-size:14px;line-height:1.6; }
.advice i { display:grid;place-items:center;flex:none;width:18px;height:18px;margin-top:2px;border-radius:50%;background:#8fb0ff;color:#fff;font-size:11px;font-style:normal; }

.risk-foot { display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:20px;padding-top:16px;border-top:1px solid #e7eef9; }
.risk-modes { display:flex;gap:8px; }
.risk-modes button { display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:0;border-radius:8px;background:transparent;color:#5b6475;font-size:14px;white-space:nowrap; }
.risk-modes svg { width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round; }
.risk-modes .active { background:#e5eeff;color:#3a65ff;font-weight:600; }
.risk-try { height:36px;padding:8px 16px;border-radius:8px;font-size:14px;--el-button-bg-color:#3a65ff;--el-button-border-color:#3a65ff; }

@container (max-width:1120px) { .metrics { grid-template-columns:repeat(2,minmax(0,1fr)); } .monitor-main { grid-template-columns:150px minmax(0,1fr); } .alarm-tabs span:nth-child(n+5) { display:none; } .alarm-list { grid-template-columns:repeat(2,minmax(0,1fr)) 20px; } .alarm-item:nth-child(3) { display:none; } }
@container (max-width:820px) { .risk-body { grid-template-columns:1fr; } }
@container (max-width:640px) { .monitor-main { grid-template-columns:1fr; } .monitor-side { display:none; } .metrics { grid-template-columns:repeat(2,minmax(0,1fr)); } .risk-foot { flex-wrap:wrap; } }
</style>
