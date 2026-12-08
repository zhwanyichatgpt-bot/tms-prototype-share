<script setup>
// 至小简 AI 工作台首页：首屏统一入口 + 8 张场景卡（设计稿 v4）
import { nextTick, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { openPrototypePage } from '../../../../../../../../src/review/prototype-navigation.mjs'
import heroImg from '../assets/home-scenes/hero-logistics.png'
import mascotImg from '../../托运单管理/详情/assets/xiaojian-mascot.png'
import { heroExamples, homeScenes, valueIconPaths, valueKinds } from '../home-scenes.js'
import AiSceneDetail from './AiSceneDetail.vue'

// 保留与 App.vue 的既有接口，本版首页只用到 example
defineProps({ contextRecords: { type: Array, default: () => [] } })
const emit = defineEmits(['example', 'analyze', 'supplement', 'skill'])

const rootRef = ref(null)
const hint = ref('')
const detailVisible = ref(false)
const activeScene = ref(null)
const route = useRoute()
const router = useRouter()

// 业务信息行图标：对象 / 路线 / 数据
const lineIcons = {
  party: 'M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M8 8h3M8 12h3M8 16h3M3 21h18',
  route: 'M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10zm0-8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  metric: 'M4 20V10M10 20V4M16 20v-7M3 20h18',
}

// 价值行动作：已纳入本版本的页面直接跳转，其余页面先提示将带入的业务信息
function goAction(action, scene) {
  if (action.target === 'AI 对话') {
    prefill(scene.example)
    return
  }
  if (action.page) {
    openPrototypePage(router, route, action.page)
    return
  }
  ElMessage.info(`将进入${action.target}，带入${action.carry}（${action.target}未纳入本版本原型）`)
}

// 价值维度图标路径（与详情弹窗共用）
const iconPaths = valueIconPaths

async function prefill(text) {
  emit('example', text)
  hint.value = '已填入上方输入框，核对后直接发送'
  await nextTick()
  rootRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  rootRef.value?.querySelector('.home-question, textarea')?.focus()
}

function openDetail(scene) {
  if (scene.detail) {
    activeScene.value = scene
    detailVisible.value = true
    return
  }
  ElMessage.info(`${scene.name} 场景详情即将上线`)
}

function handleTryFromDetail(text) {
  detailVisible.value = false
  prefill(text)
}
</script>

<template>
  <section ref="rootRef" class="daily-home scene-home">
    <slot name="onboarding" />

    <!-- 首屏：统一入口 -->
    <header class="hero">
      <img class="hero-bg" :src="heroImg" alt="" aria-hidden="true" />
      <img class="hero-robot" :src="mascotImg" alt="至小简" />
      <div class="hero-main">
        <span class="hero-tag">至小简 · 你的物流 AI 助手</span>
        <h1>把繁琐的物流活交给<em>至小简</em></h1>
        <p>微信文字、单据截图、线下表格直接丢进来，录单、排车、对账、查进度、看风险，你只管核对确认</p>
        <div class="hero-composer"><slot /></div>
        <p v-if="hint" class="hero-hint" role="status">{{ hint }}</p>
        <div class="hero-examples">
          <button v-for="text in heroExamples" :key="text" type="button" @click="prefill(text)">{{ text }}</button>
        </div>
      </div>
    </header>

    <!-- 场景卡片 -->
    <section class="scenes" aria-label="至小简能帮你做什么">
      <h2>至小简能帮你做什么</h2>
      <div class="scene-grid">
        <article v-for="scene in homeScenes" :key="scene.id" class="scene-card" :style="{ '--tint': scene.tint }"
          tabindex="0" @click="openDetail(scene)" @keydown.enter="openDetail(scene)">
          <div class="card-head">
            <div class="card-pic"><img :src="scene.image" alt="" /></div>
            <div class="card-title">
              <h3>{{ scene.name }}</h3>
              <p>{{ scene.slogan }}</p>
            </div>
            <span class="card-detail">详情 ›</span>
          </div>

          <div v-for="value in scene.values.slice(0, 1)" :key="value.label" class="value" :style="{ '--vc': valueKinds[value.kind].color }">
            <h4 class="value-label">{{ value.label }}</h4>
            <div class="value-body">
              <span class="value-doc">{{ value.doc }}</span>
              <p v-for="line in value.lines" :key="line.text" class="value-line" :class="line.icon">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="lineIcons[line.icon]" /></svg>
                <span>{{ line.text }}</span>
              </p>
              <p class="value-reason">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 5v5m0 3v.5" /></svg>
                <span>{{ value.reason }}</span>
              </p>
              <p class="value-ai"><i>AI</i><span>{{ value.ai }}</span></p>
            </div>
          </div>

          <p class="card-abilities">
            <span v-for="ability in scene.abilities" :key="ability.name || ability">
              {{ ability.name || ability }}<sup v-if="ability.badge" :class="{ pending: ability.badge === '待验证' }">{{ ability.badge }}</sup>
            </span>
          </p>

          <div class="card-foot">
            <span class="card-usage">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 2 1.5 3 2.5 3-1-3 0-6 0-9z" /></svg>
              {{ scene.usage }}
            </span>
            <button v-if="scene.values[0]" type="button" class="card-action" @click.stop="goAction(scene.values[0].action, scene)">
              {{ scene.values[0].action.text }} ›
            </button>
          </div>
        </article>
      </div>
    </section>

    <!-- 场景详情弹窗 -->
    <AiSceneDetail
      v-model="detailVisible"
      :scene="activeScene"
      @try="handleTryFromDetail"
    />
  </section>
</template>

<style scoped>
.scene-home { container-type: inline-size; display: flex; flex-direction: column; gap: 24px; width: 100%; max-width: 1480px; margin: 0 auto; padding-bottom: 32px; color: #1f2633; }

/* 首屏 */
.hero { position: relative; overflow: hidden; min-height: 280px; padding: 32px 40px; border-radius: 24px; background: #f4f7fd; box-shadow: 0 8px 30px rgb(47 107 255 / 6%); }
.hero-bg { position: absolute; inset: 0 0 0 auto; height: 100%; width: auto; max-width: 70%; object-fit: cover; object-position: right center; pointer-events: none; }
.hero-robot { position: absolute; right: 34%; bottom: 8px; width: 150px; aspect-ratio: 1; object-fit: contain; filter: drop-shadow(0 10px 24px rgb(47 107 255 / 25%)); pointer-events: none; }
.hero-main { position: relative; z-index: 1; width: min(620px, 56%); }
.hero-tag { display: inline-block; padding: 4px 12px; border-radius: 999px; background: rgb(47 107 255 / 10%); color: #2f6bff; font-size: 13px; }
.hero h1 { margin: 12px 0 8px; font-size: 36px; font-weight: 700; line-height: 1.25; letter-spacing: 0; }
.hero h1 em { font-style: normal; background: linear-gradient(90deg, #2f6bff, #6a5cff); -webkit-background-clip: text; background-clip: text; color: transparent; }
.hero > .hero-main > p { margin: 0 0 18px; color: #5b6475; font-size: 15px; line-height: 1.7; }
.hero-composer :deep(.ai-composer-wrap) { position: relative !important; inset: auto !important; width: 100% !important; margin: 0 !important; z-index: 2 !important; }
.hero-composer :deep(.home-formats) { display: none; }
.hero-composer :deep(.ai-composer) { min-height: 56px !important; border: 1px solid #dfe5f2 !important; border-radius: 14px !important; box-shadow: 0 8px 24px rgb(31 38 51 / 8%) !important; }
.hero-hint { margin: 8px 0 0; color: #2f6bff; font-size: 13px; }
.hero-examples { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
.hero-examples button { padding: 6px 14px; border: 1px solid #e1e7f3; border-radius: 999px; background: rgb(255 255 255 / 80%); color: #3d4558; font-size: 13px; cursor: pointer; }
.hero-examples button:hover { border-color: #2f6bff; color: #2f6bff; }

/* 场景卡：窄卡竖排；只保留主按钮一处强调色，内容区靠明暗分层，不用描边和整块底色 */
.scenes h2 { margin: 0 0 16px; font-size: 22px; font-weight: 700; }
.scene-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.scene-card { position: relative; display: flex; flex-direction: column; gap: 10px; padding: 15px 15px 12px; border: 1px solid #eef1f6; border-radius: 18px; background: linear-gradient(180deg, var(--tint) 0, #fff 56px); box-shadow: 0 2px 12px rgb(31 38 51 / 4%); cursor: pointer; transition: transform .2s, box-shadow .2s; }
.scene-card:hover, .scene-card:focus-visible { transform: translateY(-3px); box-shadow: 0 12px 28px rgb(31 38 51 / 9%); outline: none; }
.card-head { display: flex; gap: 10px; align-items: center; }
.card-pic { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; background: #fff; }
.card-pic img { width: 34px; height: 34px; object-fit: contain; }
.card-title { flex: 1; min-width: 0; }
.card-title h3 { margin: 0; font-size: 16px; font-weight: 700; white-space: nowrap; }
.card-title p { margin: 2px 0 0; color: #6b7487; font-size: 12px; line-height: 1.45; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card-detail { flex: none; align-self: flex-start; color: #9aa2b3; font-size: 12px; }

.value { display: flex; flex-direction: column; gap: 8px; }
.value-label { margin: 2px 0 0; padding-left: 10px; border-left: 3px solid var(--vc); color: #1f2633; font-size: 16px; font-weight: 700; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.value-gain { flex: none; padding: 2px 9px; border-radius: 999px; background: color-mix(in srgb, var(--vc) 12%, white); color: var(--vc); font-size: 13px; font-weight: 700; white-space: nowrap; }

.value-body { display: flex; flex-direction: column; gap: 5px; padding: 10px 11px; border-radius: 12px; background: #f7f9fc; }
.value-doc { align-self: flex-start; margin-bottom: 1px; padding: 1px 7px; border-radius: 5px; background: #fff; color: #5b6475; font-size: 11px; font-weight: 600; }
.value-line { display: flex; align-items: center; gap: 6px; margin: 0; color: #3d4558; font-size: 12px; line-height: 1.45; }
.value-line span { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.value-line.party span, .value-line.metric span { color: #1f2633; font-weight: 600; }
.value-line svg { flex: none; width: 14px; height: 14px; fill: none; stroke: #9aa2b3; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }

.value-reason { display: flex; align-items: flex-start; gap: 6px; margin: 3px 0 0; padding-top: 8px; border-top: 1px dashed #dfe4ec; color: #7c8599; font-size: 12px; line-height: 1.45; }
.value-reason svg { flex: none; width: 14px; height: 14px; margin-top: 1px; fill: none; stroke: #f59e0b; stroke-width: 2; stroke-linecap: round; }
.value-ai { display: flex; align-items: flex-start; gap: 6px; margin: 3px 0 0; padding: 7px 9px; border-radius: 9px; background: #fff; color: #1f2633; font-size: 12px; font-weight: 500; line-height: 1.45; }
.value-ai i { flex: none; margin-top: 1px; padding: 0 5px; border-radius: 4px; background: #16a34a; color: #fff; font-size: 11px; font-style: normal; font-weight: 700; line-height: 16px; }
.value-reason span, .value-ai span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.card-abilities { display: flex; flex-wrap: nowrap; margin: auto 0 0; overflow: hidden; color: #8a93a6; font-size: 11px; white-space: nowrap; }
.card-abilities span { flex: none; }
.card-abilities span + span::before { content: '·'; margin: 0 6px; color: #c3c9d4; }
.card-abilities sup { margin-left: 2px; padding: 0 3px; border-radius: 3px; background: #ff5b5b; color: #fff; font-size: 9px; vertical-align: 2px; }
.card-abilities sup.pending { background: #fff1e6; color: #f97316; }

.card-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 10px; border-top: 1px solid #f0f2f6; }
.card-usage { display: inline-flex; align-items: center; gap: 4px; min-width: 0; color: #8a93a6; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card-usage svg { flex: none; width: 12px; height: 12px; fill: #ff7a3d; }
.card-action { flex: none; padding: 5px 11px; border: 0; border-radius: 999px; background: #eef4ff; color: #2f6bff; font-size: 12px; font-weight: 600; cursor: pointer; transition: background .2s, color .2s; }
.card-action:hover { background: #2f6bff; color: #fff; }

/* 按内容区宽度切换列数，避免侧栏展开时卡片过窄 */
@container (max-width: 1240px) {
  .scene-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@container (max-width: 1180px) {
  .hero-robot { right: 4%; width: 120px; }
}
@container (max-width: 900px) {
  .scene-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .hero-robot { display: none; }
  .hero-main { width: 100%; }
  .hero-bg { opacity: .35; }
}
@container (max-width: 620px) {
  .scene-grid { grid-template-columns: 1fr; }
}
</style>
