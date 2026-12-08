<script setup>
// 至小简 AI 工作台：场景详情弹窗（左侧能力列表 + 右侧能力详情）
import { computed, ref, watch } from 'vue'
import { ElDialog } from 'element-plus'
import { valueIconPaths, valueKinds } from '../home-scenes.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  scene: { type: Object, default: null },
})

const emit = defineEmits(['update:modelValue', 'try'])

const activeIndex = ref(0)

// 每次打开弹窗或切换场景时默认选中第一项能力
watch(
  () => [props.modelValue, props.scene?.id],
  ([visible]) => {
    if (visible) activeIndex.value = 0
  }
)

const visible = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val),
})

const detail = computed(() => props.scene?.detail || null)
const abilities = computed(() => detail.value?.abilities || [])
const activeAbility = computed(() => abilities.value[activeIndex.value] || abilities.value[0] || null)

// 4 步流程图标路径（输入/上传 -> AI 识别 -> 生成草稿 -> 核对确认）
const stepIconPaths = [
  'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',
  'M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M7 12h10',
  'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4',
  'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm-3.5-9.5 2.5 2.5 4.5-5',
]

// 把 **加粗** 片段拆分为结构化数组，避免 v-html
function segments(text) {
  if (!text) return []
  return text.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(part =>
    part.startsWith('**')
      ? { strong: true, text: part.slice(2, -2) }
      : { strong: false, text: part }
  )
}

const abilityTypes = {
  智办: { short: '办', color: '#2F6BFF', dot: '#E8F0FF', pill: '#EEF4FF' },
  智研: { short: '研', color: '#7B61FF', dot: '#F2EEFF', pill: '#F2EEFF' },
  智推: { short: '推', color: '#FF8A3D', dot: '#FFF2E8', pill: '#FFF2E8' },
  智搜: { short: '搜', color: '#0EA5A4', dot: '#E6F7F7', pill: '#E6F7F7' },
  智问: { short: '问', color: '#16A34A', dot: '#EAF8EE', pill: '#EAF8EE' },
}

function typeStyle(type, placement) {
  const palette = abilityTypes[type]
  return placement === 'pill'
    ? { color: '#2f6bff', backgroundColor: '#eef4ff' }
    : { color: '#5b6475', backgroundColor: '#f1f3f7' }
}

function handleTry() {
  if (!activeAbility.value?.example) return
  emit('try', activeAbility.value.example)
}

function closeDialog() {
  visible.value = false
}
</script>

<template>
  <ElDialog
    v-model="visible"
    width="1080px"
    align-center
    append-to-body
    :show-close="false"
    class="ai-scene-detail-dialog"
    :aria-label="scene ? `${scene.name} 场景详情` : '场景详情'"
  >
    <div v-if="scene && detail" class="detail-shell" :style="{ '--tint': scene.tint || '#EAF2FF' }">
      <!-- 顶部总览区 -->
      <header class="detail-header">
        <button type="button" class="close-btn" aria-label="关闭弹窗" @click="closeDialog">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        <div class="header-top">
          <div class="header-pic">
            <img :src="scene.image" :alt="scene.name" />
          </div>
          <div class="header-meta">
            <div class="header-title-row">
              <h2>{{ scene.name }}</h2>
              <span class="header-usage">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 2 1.5 3 2.5 3-1-3 0-6 0-9z" />
                </svg>
                {{ scene.usage }}
              </span>
            </div>
            <p class="header-slogan">{{ scene.slogan }}</p>
          </div>
        </div>

        <div class="header-values">
          <div
            v-for="(item, idx) in detail.values"
            :key="`${item.label}-${idx}`"
            class="header-value-card"
            :style="{ '--vc': valueKinds[item.kind].color }"
          >
            <span class="hv-label">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path :d="valueIconPaths[valueKinds[item.kind].icon]" />
              </svg>
              {{ item.label }}
            </span>
            <span class="hv-text">
              <template v-for="(seg, i) in segments(item.text)" :key="i">
                <strong v-if="seg.strong">{{ seg.text }}</strong>
                <template v-else>{{ seg.text }}</template>
              </template>
            </span>
          </div>
        </div>

        <p class="header-intro">{{ detail.intro }}</p>

        <div class="header-roles">
          <span class="roles-label">适用岗位</span>
          <span v-for="role in detail.roles" :key="role" class="role-tag">{{ role }}</span>
        </div>
      </header>

      <!-- 主体双栏区 -->
      <div class="detail-body">
        <!-- 左栏：能做的事 -->
        <aside class="ability-sidebar" aria-label="能做的事">
          <h3>能做的事</h3>
          <ul class="ability-list" role="tablist" aria-orientation="vertical">
            <li v-for="(item, idx) in abilities" :key="item.id || item.name">
              <button
                type="button"
                role="tab"
                class="ability-tab"
                :class="{ active: idx === activeIndex }"
                :aria-selected="idx === activeIndex"
                @click="activeIndex = idx"
              >
                <span class="type-dot" :style="typeStyle(item.type, 'dot')">
                  {{ abilityTypes[item.type].short }}
                </span>
                <span class="ability-name">{{ item.name }}</span>
                <span v-if="item.badge" class="ability-badge">{{ item.badge }}</span>
              </button>
            </li>
          </ul>
        </aside>

        <!-- 右栏：当前选中能力详情 -->
        <section v-if="activeAbility" class="ability-panel" role="tabpanel">
          <div class="panel-head">
            <div class="panel-title-wrap">
              <div class="panel-title-line">
                <h4>{{ activeAbility.name }}</h4>
                <span v-if="activeAbility.badge" class="ability-badge">{{ activeAbility.badge }}</span>
              </div>
              <p class="panel-summary">{{ activeAbility.summary }}</p>
            </div>
            <span
              class="type-pill"
              :style="typeStyle(activeAbility.type, 'pill')"
            >
              {{ activeAbility.type }}
            </span>
          </div>

          <!-- 以前 -> 现在 对比 -->
          <div class="compare-row">
            <div class="compare-card is-before">
              <span class="compare-label">以前</span>
              <div v-if="activeAbility.beforeHeadline" class="before-headline">{{ activeAbility.beforeHeadline }}</div>
              <p class="compare-desc">{{ activeAbility.before }}</p>
            </div>
            <div class="compare-arrow" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M5 12h14m-5-5 5 5-5 5" />
              </svg>
            </div>
            <div class="compare-card is-now">
              <span class="compare-label">现在</span>
              <div class="now-headline">{{ activeAbility.nowHeadline }}</div>
              <p class="now-sub">{{ activeAbility.nowSub }}</p>
            </div>
          </div>

          <!-- 以你的业务为例 -->
          <div class="section-block is-case">
            <div class="business-case">
              <div class="case-head">
                <span class="case-icon-wrap" aria-hidden="true">
                  <svg class="case-icon" viewBox="0 0 24 24">
                    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 12h6M9 16h4" />
                  </svg>
                </span>
                <h5>以你的业务为例</h5>
              </div>
              <p class="case-text">
                <template v-for="(seg, i) in segments(activeAbility.businessCase)" :key="i">
                  <strong v-if="seg.strong">{{ seg.text }}</strong>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </p>
            </div>
          </div>

          <!-- 怎么用（4步） -->
          <div class="section-block is-steps">
            <h5>怎么用</h5>
            <ol class="steps-grid">
              <li v-for="(step, idx) in activeAbility.steps" :key="step" class="step-item">
                <div class="step-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path :d="stepIconPaths[idx] || stepIconPaths[0]" />
                  </svg>
                </div>
                <span class="step-text">{{ step }}</span>
              </li>
            </ol>
          </div>

          <!-- 底部去试试行动条 -->
          <div class="try-bar">
            <div class="try-prompt">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>试试「{{ activeAbility.example }}」</span>
            </div>
            <button type="button" class="try-btn" @click="handleTry">去试试</button>
          </div>
        </section>
      </div>
    </div>
  </ElDialog>
</template>

<style scoped>
:global(.el-dialog.ai-scene-detail-dialog) {
  padding: 0;
  border-radius: 24px;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 24px 64px rgb(15 23 42 / 22%);
  max-width: calc(100vw - 48px);
}

:global(.el-dialog.ai-scene-detail-dialog .el-dialog__header) {
  display: none;
}

:global(.el-dialog.ai-scene-detail-dialog .el-dialog__body) {
  padding: 0;
  color: #1f2633;
  max-height: calc(100vh - 48px);
  overflow-y: auto;
}

.detail-shell {
  display: flex;
  flex-direction: column;
  color: #1f2633;
}

/* 顶部总览 */
.detail-header {
  position: relative;
  padding: 26px 32px 20px;
  background: linear-gradient(180deg, var(--tint) 0%, #f5f9ff 58%, #ffffff 100%);
  border-bottom: 1px solid #eaeef5;
}

.close-btn {
  position: absolute;
  top: 20px;
  right: 24px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid rgb(226 232 244 / 90%);
  border-radius: 50%;
  background: rgb(255 255 255 / 90%);
  color: #64748b;
  cursor: pointer;
  transition: background-color 0.16s, color 0.16s, border-color 0.16s;
}

.close-btn:hover {
  background: #ffffff;
  border-color: #cbd5e1;
  color: #1f2633;
}

.close-btn svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

.header-top {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-right: 48px;
}

.header-pic {
  flex: none;
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 6px 18px rgb(47 107 255 / 8%), inset 0 0 0 1px rgb(255 255 255 / 80%);
}

.header-pic img {
  width: 62px;
  height: 62px;
  object-fit: contain;
}

.header-meta {
  flex: 1;
  min-width: 0;
}

.header-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.header-title-row h2 {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.3;
  color: #1f2633;
}

.header-usage {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #6b7487;
}

.header-usage svg {
  width: 14px;
  height: 14px;
  fill: #ff7a3d;
}

.header-slogan {
  margin: 6px 0 0;
  font-size: 14px;
  line-height: 1.5;
  color: #5b6475;
}

.header-values {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 18px;
}

.header-value-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 16px;
  border-radius: 12px;
  background: #f7f9fc;
  border: 1px solid #eef1f6;
}

.hv-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  font-weight: 700;
  color: #1f2633;
}

.hv-label svg {
  color: #2f6bff;
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.hv-text {
  font-size: 13px;
  line-height: 1.5;
  color: #3d4558;
}

.hv-text strong {
  font-size: 15px;
  font-weight: 700;
  color: #1f2633;
}

.header-intro {
  margin: 16px 0 0;
  font-size: 13.5px;
  line-height: 1.7;
  color: #4a5263;
}

.header-roles {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.roles-label {
  font-size: 12.5px;
  color: #6b7487;
  margin-right: 2px;
}

.role-tag {
  display: inline-flex;
  align-items: center;
  padding: 3px 11px;
  border-radius: 999px;
  background: #f2f4f8;
  color: #4a5263;
  font-size: 12px;
  line-height: 1.5;
}

/* 主体左右双栏 */
.detail-body {
  display: flex;
  align-items: stretch;
  background: #ffffff;
}

.ability-sidebar {
  flex: none;
  width: 252px;
  padding: 22px 16px 26px 24px;
  border-right: 1px solid #eaeef5;
}

.ability-sidebar h3 {
  margin: 0 0 12px;
  padding-left: 4px;
  font-size: 15px;
  font-weight: 700;
  color: #1f2633;
}

.ability-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ability-tab {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: #3d4558;
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.16s, color 0.16s;
}

.ability-tab:hover {
  background: #f6f8fc;
}

.ability-tab.active {
  background: linear-gradient(90deg, #e8f1ff 0%, #f4f8ff 100%);
  color: #2f6bff;
  font-weight: 600;
}

.ability-tab.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 999px;
  background: #2f6bff;
}

.type-dot {
  flex: none;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}

.ability-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ability-badge {
  flex: none;
  padding: 1px 6px;
  border-radius: 4px;
  background: #ebf2ff;
  color: #2f6bff;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.4;
}

/* 右栏详情 */
.ability-panel {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 22px 32px 24px 28px;
}

.panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.panel-title-wrap {
  min-width: 0;
}

.panel-title-line {
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-title-line h4 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  color: #1f2633;
}

.panel-summary {
  margin: 5px 0 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: #5b6475;
}

.type-pill {
  flex: none;
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}

/* 以前 -> 现在：左弱右亮，拉开前后反差但不压过业务案例 */
.compare-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 10px;
}

.compare-card {
  position: relative;
  overflow: hidden;
  align-self: stretch;
  display: flex;
  flex-direction: column;
  padding: 13px 16px;
  border-radius: 12px;
}

.compare-card.is-before {
  background: #f8f9fc;
  border: 1px solid #ebeff5;
}

.compare-card.is-now {
  padding-left: 18px;
  background: linear-gradient(180deg, #f8fbff 0%, #ffffff 55%);
  border: 1px solid #d4e3ff;
  box-shadow: 0 3px 12px rgb(47 107 255 / 5%);
}

.compare-card.is-now::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: #2f6bff;
}

.compare-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}

.compare-label::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.compare-card.is-before .compare-label {
  color: #8c95a6;
}

.compare-card.is-before .compare-label::before {
  background: #c1c9d6;
}

.compare-card.is-now .compare-label {
  color: #2f6bff;
}

.compare-card.is-now .compare-label::before {
  background: #2f6bff;
}

.before-headline {
  margin-top: 6px;
  font-size: 15.5px;
  font-weight: 600;
  line-height: 1.35;
  color: #5b6475;
}

.compare-desc {
  margin: 5px 0 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: #7b8499;
}

.now-headline {
  margin-top: 6px;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.35;
  color: #2f6bff;
}

.now-sub {
  margin: 5px 0 0;
  font-size: 13px;
  line-height: 1.6;
  color: #3d4558;
}

.compare-arrow {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #eef4ff;
  color: #2f6bff;
}

.compare-arrow svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* 区块标题 */
.section-block h5 {
  margin: 0 0 10px;
  font-size: 14px;
  font-weight: 700;
  color: #1f2633;
}

/* 以你的业务为例：右栏视觉重心 */
.business-case {
  position: relative;
  overflow: hidden;
  padding: 16px 20px 18px 22px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid #e6ebf3;
  box-shadow: 0 4px 16px rgb(15 23 42 / 5%);
}

.business-case::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: #2f6bff;
}

.case-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.case-icon-wrap {
  flex: none;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: #eef4ff;
  color: #2f6bff;
}

.case-icon {
  width: 14px;
  height: 14px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.case-head h5 {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.4;
  color: #1f2633;
}

.case-text {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.75;
  color: #1f2633;
}

.case-text strong {
  color: #2f6bff;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

/* 怎么用（4 步）：弱化为轻量辅助信息 */
.section-block.is-steps {
  padding-top: 2px;
}

.section-block.is-steps h5 {
  margin: 0 0 10px;
  font-size: 12.5px;
  font-weight: 600;
  color: #858e9e;
}

.steps-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.step-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.step-item:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 14px;
  left: calc(50% + 20px);
  right: calc(-50% + 12px);
  border-top: 1px dashed #dfe5ef;
  pointer-events: none;
}

.step-icon {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f4f6fa;
  border: 1px solid #e6ebf3;
  color: #7b8499;
}

.step-icon svg {
  width: 14px;
  height: 14px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.step-text {
  margin-top: 7px;
  font-size: 12px;
  line-height: 1.45;
  color: #6b7487;
}

/* 去试试行动条 */
.try-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 9px 10px 9px 16px;
  border-radius: 12px;
  background: #f8faff;
  border: 1px solid #e1ebff;
}

.try-prompt {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  color: #3d4558;
  font-size: 13px;
  font-weight: 500;
}

.try-prompt svg {
  flex: none;
  width: 16px;
  height: 16px;
  fill: none;
  stroke: #2f6bff;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.try-prompt span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.try-btn {
  flex: none;
  padding: 8px 24px;
  border: 0;
  border-radius: 10px;
  background: #2f6bff;
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.16s, box-shadow 0.16s;
}

.try-btn:hover {
  background: #235be0;
  box-shadow: 0 4px 12px rgb(47 107 255 / 26%);
}

@media (max-width: 860px) {
  .header-values {
    grid-template-columns: 1fr;
  }

  .detail-body {
    flex-direction: column;
  }

  .ability-sidebar {
    width: 100%;
    border-right: 0;
    border-bottom: 1px solid #eaeef5;
  }

  .compare-row {
    grid-template-columns: 1fr;
  }

  .compare-arrow {
    justify-self: center;
    transform: rotate(90deg);
  }

  .steps-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .step-item:not(:last-child)::after {
    display: none;
  }
}
</style>
