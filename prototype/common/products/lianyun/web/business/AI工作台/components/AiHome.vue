<script setup>
// 至小简 AI 工作台首页：首屏统一入口 + 建单、调度、风控、结算、经营五张演示卡
import { nextTick, ref } from 'vue'
import { ElMessage } from 'element-plus'
import heroImg from '../assets/home-scenes/hero-logistics.png'
import mascotImg from '../../托运单管理/详情/assets/xiaojian-mascot.png'
import { heroExamples, homeScenes } from '../home-scenes.js'
import AiSceneDetail from './AiSceneDetail.vue'
import AiOrderCard from './AiOrderCard.vue'
import AiDispatchScheduleCard from './AiDispatchScheduleCard.vue'
import AiSettlementCard from './AiSettlementCard.vue'
import AiBusinessCard from './AiBusinessCard.vue'
import AiRiskCard from './AiRiskCard.vue'

// 保留与 App.vue 的既有接口，本版首页只用到 example
defineProps({ contextRecords: { type: Array, default: () => [] } })
const emit = defineEmits(['example', 'analyze', 'supplement', 'skill'])

const rootRef = ref(null)
const hint = ref('')
const detailVisible = ref(false)
const activeScene = ref(null)
const orderScene = homeScenes.find(scene => scene.id === 'order')
const dispatchScene = homeScenes.find(scene => scene.id === 'dispatch')
const riskScene = homeScenes.find(scene => scene.id === 'risk')
const settlementScene = homeScenes.find(scene => scene.id === 'settlement')
const businessScene = homeScenes.find(scene => scene.id === 'business')

async function prefill(text) {
  emit('example', text)
  hint.value = text ? '已填入上方输入框，核对后直接发送' : '粘贴你的原话，或点击上传文件添加表格、照片'
  await nextTick()
  rootRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  rootRef.value?.querySelector('.home-question, textarea')?.focus()
}

// 建单体验沿用现有 AI 输入入口，不增加确认步骤或自动发送。
async function startOrderExperience(text) {
  emit('example', text)
  hint.value = ''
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

    <section class="scenes" aria-label="至小简能帮你做什么">
      <h2>至小简能帮你做什么</h2>
      <div class="scene-list">
        <AiOrderCard :scene="orderScene" @detail="openDetail(orderScene)" @try="startOrderExperience" />
        <AiDispatchScheduleCard @detail="openDetail(dispatchScene)" @try="startOrderExperience" />
        <AiRiskCard @detail="openDetail(riskScene)" @try="startOrderExperience" />
        <AiSettlementCard @detail="openDetail(settlementScene)" @try="startOrderExperience" />
        <AiBusinessCard @detail="openDetail(businessScene)" @try="startOrderExperience" />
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
.hero { box-sizing:border-box; position: relative; overflow: hidden; min-height:220px; padding:16px 24px; border-radius: 24px; background: #f4f7fd; box-shadow: 0 8px 30px rgb(47 107 255 / 6%); }
.hero-bg { position: absolute; inset: 0 0 0 auto; height: 100%; width: auto; max-width: 70%; object-fit: cover; object-position: right center; pointer-events: none; }
.hero-robot { position: absolute; right:4%; bottom:8px; width:100px; aspect-ratio: 1; object-fit: contain; filter: drop-shadow(0 10px 24px rgb(47 107 255 / 25%)); pointer-events: none; }
.hero-main { position: relative; z-index: 1; width:78%; }
.hero-tag { position:absolute;left:calc(100% + 12px);top:0;white-space:nowrap;padding:4px 8px;border-radius:999px;background:rgb(47 107 255 / 10%);color:#2f6bff;font-size:12px; }
.hero h1 { margin:0 0 6px; font-size:28px; font-weight:700;line-height:1.2;letter-spacing:0; }
.hero h1 em { font-style: normal; background: linear-gradient(90deg, #2f6bff, #6a5cff); -webkit-background-clip: text; background-clip: text; color: transparent; }
.hero > .hero-main > p { margin:0 0 10px;color:#5b6475;font-size:14px;line-height:1.5; }
.hero-composer :deep(.ai-composer-wrap) { position: relative !important; inset: auto !important; width: 100% !important; margin: 0 !important; z-index: 2 !important; }
.hero-composer :deep(.home-formats) { display: none; }
.hero-composer :deep(.ai-composer) { min-height: 56px !important; border: 1px solid #dfe5f2 !important; border-radius: 14px !important; box-shadow: 0 8px 24px rgb(31 38 51 / 8%) !important; }
.hero-hint { margin: 8px 0 0; color: #2f6bff; font-size: 13px; }
.hero-examples { display:flex;flex-wrap:wrap;gap:8px;margin-top:10px; }
.hero-examples button { padding:4px 12px;border:1px solid #e1e7f3;border-radius:999px;background:rgb(255 255 255 / 80%);color:#3d4558;font-size:12px;cursor:pointer; }
.hero-examples button:hover { border-color: #2f6bff; color: #2f6bff; }

/* 四张演示卡整行排列，卡片外壳样式由各卡组件统一 */
.scenes h2 { margin: 0 0 16px; font-size: 22px; font-weight: 700; }
.scene-list { display: flex; flex-direction: column; gap: 24px; }

@container (max-width: 1180px) {
  .hero-robot { width: 90px; }
}
@container (max-width: 900px) {
  .hero-robot { display: none; }
  .hero-main { width: 100%; }
  .hero-bg { opacity: .35; }
}
</style>
