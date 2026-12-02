<script setup>
// 至小简 AI 工作台首页：首屏统一入口 + 8 张场景卡（设计稿 v4）
import { nextTick, ref } from 'vue'
import { ElMessage } from 'element-plus'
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

// 价值维度图标路径（与详情弹窗共用）
const iconPaths = valueIconPaths

// 把 **数字** 拆成加粗片段
function segments(text) {
  return text.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(part =>
    part.startsWith('**') ? { strong: true, text: part.slice(2, -2) } : { strong: false, text: part })
}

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
          </div>

          <div class="card-values">
            <div v-for="value in scene.values" :key="value.label" class="value" :style="{ '--vc': valueKinds[value.kind].color }">
              <span class="value-label">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="iconPaths[valueKinds[value.kind].icon]" /></svg>
                {{ value.label }}
              </span>
              <span class="value-text">
                <template v-for="(seg, i) in segments(value.text)" :key="i"><b v-if="seg.strong">{{ seg.text }}</b><template v-else>{{ seg.text }}</template></template>
              </span>
            </div>
          </div>

          <ul class="card-abilities">
            <li v-for="ability in scene.abilities" :key="ability.name || ability">
              {{ ability.name || ability }}<sup v-if="ability.badge" :class="{ pending: ability.badge === '待验证' }">{{ ability.badge }}</sup>
            </li>
          </ul>

          <button type="button" class="card-example" @click.stop="prefill(scene.example)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5z" /></svg>
            <span>试试「{{ scene.example }}」</span>
            <i aria-hidden="true">→</i>
          </button>
          <div class="card-foot">
            <span class="card-usage">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 2 1.5 3 2.5 3-1-3 0-6 0-9z" /></svg>
              {{ scene.usage }}
            </span>
            <span class="card-detail">查看详情 ›</span>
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

/* 场景卡 */
.scenes h2 { margin: 0 0 16px; font-size: 22px; font-weight: 700; }
.scene-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; }
.scene-card { position: relative; display: flex; flex-direction: column; gap: 14px; padding: 18px 18px 14px; border-radius: 20px; background: linear-gradient(180deg, var(--tint) 0, #fff 96px); box-shadow: 0 4px 18px rgb(31 38 51 / 6%); cursor: pointer; transition: transform .2s, box-shadow .2s; }
.scene-card:hover, .scene-card:focus-visible { transform: translateY(-3px); box-shadow: 0 12px 30px rgb(31 38 51 / 10%); outline: none; }
.card-head { display: flex; gap: 12px; align-items: flex-start; }
.card-pic { flex: none; display: grid; place-items: center; width: 72px; height: 72px; border-radius: 16px; background: #fff; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 60%); }
.card-pic img { width: 64px; height: 64px; object-fit: contain; }
.card-title { flex: 1; min-width: 0; }
.card-title h3 { margin: 0; font-size: 19px; font-weight: 700; white-space: nowrap; }
.card-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.card-usage { display: inline-flex; align-items: center; gap: 4px; color: #6b7487; font-size: 12px; white-space: nowrap; }
.card-usage svg { width: 13px; height: 13px; fill: #ff7a3d; }
.card-title p { margin: 4px 0 0; color: #5b6475; font-size: 13px; line-height: 1.55; min-height: 40px; }

.card-values { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.value { display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; border-radius: 12px; background: color-mix(in srgb, var(--vc) 7%, white); }
.value-label { display: inline-flex; align-items: center; gap: 5px; color: var(--vc); font-size: 13px; font-weight: 700; }
.value-label svg { width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.value-text { color: #3d4558; font-size: 12px; line-height: 1.5; min-height: 36px; }
.value-text b { color: var(--vc); font-size: 15px; font-weight: 700; white-space: nowrap; }

.card-abilities { display: flex; flex-wrap: wrap; align-content: flex-start; gap: 6px; min-height: 58px; margin: 0; padding: 0; list-style: none; }
.card-abilities li { position: relative; flex: none; padding: 4px 9px; border-radius: 999px; background: #f2f4f8; color: #4a5263; font-size: 12px; white-space: nowrap; }
.card-abilities sup { margin-left: 3px; padding: 0 4px; border-radius: 4px; background: #ff5b5b; color: #fff; font-size: 10px; vertical-align: 2px; }
.card-abilities sup.pending { background: #fff1e6; color: #f97316; }

.card-example { display: flex; align-items: center; gap: 8px; width: 100%; margin-top: auto; padding: 9px 12px; border: 0; border-radius: 10px; background: #f0f5ff; color: #2f6bff; font-size: 13px; text-align: left; cursor: pointer; }
.card-example svg { flex: none; width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; }
.card-example span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.card-example i { font-style: normal; }
.card-example:hover { background: #e3ecff; }
.card-detail { color: #8a93a6; font-size: 12px; }

/* 按内容区宽度切换列数，避免侧栏展开时卡片过窄 */
@container (max-width: 1180px) {
  .scene-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .hero-robot { right: 4%; width: 120px; }
}
@container (max-width: 900px) {
  .hero-robot { display: none; }
  .hero-main { width: 100%; }
  .hero-bg { opacity: .35; }
}
</style>
