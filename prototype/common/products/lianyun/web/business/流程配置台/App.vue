<script setup>
/**
 * 流程配置台 · 联运业务 Web 页面入口。
 * 原 .archify/flow-console-20261126-111131/flow-console.html 的流程汇总与画布交互迁入
 * TMS 3.0 公共业务框架 TmsWebShell；不另设顶部栏、不使用 iframe 或外链页面。
 * 改动在页面内保留：返回汇总再进入画布、离开本页后重进均沿用同一份页面状态。
 */
import { nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { openPrototypePage } from '../../../../../../../src/review/prototype-navigation.mjs'
import TmsWebShell from '../../../../../shared/web/tms-web-shell/TmsWebShell.vue'
import FlowSummary from './FlowSummary.vue'
import FlowCanvas from './FlowCanvas.vue'
import FlowNodeDrawer from './FlowNodeDrawer.vue'
import FlowPlanPreview from './FlowPlanPreview.vue'
import { SCENARIO_INDEX, createDraft } from './flow-data.js'
import './flow-console.css'

const router = useRouter()
const route = useRoute()
const asset = (name) => `/transport-settlement-assets/${name}`

/* 顶部栏应用菜单 */
const navMenus = [
  { key: 'workbench', label: '工作台' },
  { key: 'twin', label: '3D数字孪生' },
  { key: 'screen', label: '数字大屏展示' },
  { key: 'apps', label: '应用导航' },
  { key: 'business', label: '业务工作台' },
]

/* 左侧图标栏（坐标取自真实系统） */
const railItems = [
  {
    key: 'app',
    label: '应用',
    left: 8,
    top: 388,
    width: 48,
    height: 68,
    imgs: [{ src: asset('rail-app.png'), x: 14, y: 18, w: 32, h: 32 }],
  },
  {
    key: 'store',
    label: '云商城',
    left: 8,
    top: 481,
    width: 48,
    height: 68,
    imgs: [{ src: asset('rail-store.png'), x: 14, y: 18, w: 32, h: 32 }],
  },
]

const workspaceTabs = [{ key: 'flowConsole', label: '流程配置台' }]

/* ---------- 页面状态：按模板缓存画布草稿，返回汇总不清空 ---------- */
const drafts = new Map()
const activeIndex = ref(SCENARIO_INDEX)
const view = ref('summary')
const previewType = ref('')
const previewOpen = ref(false)
const contentRef = ref(null)
const canvasRef = ref(null)

/* 画布内层尺寸由工具栏下方的剩余高度撑满，这里只在视图/抽屉切换后重算内层绘图尺寸 */
function measureContent() {
  canvasRef.value?.measure()
}

function ensureDraft(index) {
  if (!drafts.has(index)) drafts.set(index, createDraft(index))
  return drafts.get(index)
}

/* 画布直接读写模板缓存对象：返回汇总、离开页面再进来都保留本次改动 */
const model = reactive(ensureDraft(SCENARIO_INDEX))
let currentIndex = SCENARIO_INDEX

function loadInto(index) {
  const draft = ensureDraft(index)
  currentIndex = index
  activeIndex.value = index
  Object.assign(model, draft, { openId: '' })
}

/* 删除节点：同时清理指向它的连线，并解除选中 */
function removeNode(id) {
  currentIndex = activeIndex.value
  model.nodes = model.nodes.filter(node => node.id !== id)
  model.edges = model.edges.filter(edge => edge.from !== id && edge.to !== id)
  if (model.openId === id) model.openId = ''
}

function openFlow() {
  loadInto(activeIndex.value)
  view.value = 'canvas'
  nextTick(measureContent)
}

function backToSummary() {
  model.openId = ''
  view.value = 'summary'
}

function resetTemplate() {
  drafts.set(currentIndex, createDraft(currentIndex))
  loadInto(currentIndex)
  nextTick(measureContent)
}

function selectNode(id) {
  model.openId = id
}
function closeDrawer() {
  model.openId = ''
}
function openPreview(type) {
  previewType.value = type === 'multi' ? 'multi' : type === 'container' ? 'container' : 'ordinary'
  previewOpen.value = true
}
function closePreview() {
  previewOpen.value = false
}

/* 视图切换后重算画板尺寸，避免抽屉打开后连线错位 */
watch([view, () => model.openId], () => {
  nextTick(measureContent)
})

function goWorkbench() {
  openPrototypePage(router, route, 'systemWorkbench')
}

onMounted(() => {
  measureContent()
})
onBeforeUnmount(() => {
  model.openId = ''
})
</script>

<template>
  <div class="flow-console-app">
    <TmsWebShell
      variant="business"
      workspace-variant="workbench"
      fluid
      site-name="至简测试企业"
      organization-name="至简测试企业"
      date-text="2026 年 11 月 08 日"
      weather-text="-6℃晴"
      :menus="navMenus"
      active-menu="workbench"
      :tabs="workspaceTabs"
      active-tab-key="flowConsole"
      :nav-items="railItems"
      active-nav="app"
      @go-workbench="goWorkbench"
      @close-tab="goWorkbench"
    >
      <template #logo>
        <img class="fc-shell-logo" :src="asset('logo.png')" alt="至简集运" />
      </template>
      <template #avatar>
        <img :src="asset('avatar.png')" alt="" />
      </template>
      <template #weather-icon>
        <img :src="asset('weather.png')" alt="" />
      </template>
      <template #actions>
        <img :src="asset('tool-stat.png')" alt="" />
        <img :src="asset('tool-alarm.png')" alt="" />
        <img :src="asset('tool-setting.png')" alt="" />
      </template>

      <div ref="contentRef" class="flow-console">
        <FlowSummary v-if="view === 'summary'" @open="openFlow" />
        <FlowCanvas
          v-else
          ref="canvasRef"
          :model="model"
          :index="activeIndex"
          @back="backToSummary"
          @select="selectNode"
          @remove="removeNode"
          @reset="resetTemplate"
        />
        <FlowNodeDrawer
          v-if="view === 'canvas' && model.openId"
          :model="model"
          :node-id="model.openId"
          @close="closeDrawer"
          @remove="removeNode"
          @preview="openPreview"
        />
        <FlowPlanPreview v-if="previewOpen" :model="model" :type="previewType" @close="closePreview" />
      </div>
    </TmsWebShell>
  </div>
</template>
