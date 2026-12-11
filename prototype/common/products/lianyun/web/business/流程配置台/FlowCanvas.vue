<script setup>
/**
 * 流程配置台 · 画布视图（原 HTML 画布区）。
 * 承载节点库、节点摆放/拖动/连线、自动排列。
 * 选中节点后在框架内打开配置抽屉（本页内实现，不使用 iframe）。
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { ElMessageBox } from 'element-plus'
import {
  BOARD_H, BOARD_W, DISPATCH_MODES, NODE_H, NODE_LIB, NODE_W, POS, TEMPLATE_TITLE,
  createNode, drawPath, edgePath, fieldsFor, planTypesText, settlementObjects,
} from './flow-data.js'

const props = defineProps({
  model: { type: Object, required: true },
  index: { type: Number, default: 0 },
})
const emit = defineEmits(['back', 'select', 'remove', 'reset'])

const boardRef = ref(null)
const innerRef = ref(null)
const wirePath = ref('')
/* 拖动 / 连线的临时态只在本组件存活期内存在，卸载时统一清理 */
const localState = { node: null, wire: null, listeners: [] }
/* 悬停端口不会触发节点拖动；这里记下端口按下时的节点，避免父节点 pointerdown 抢跑 */
let portCapture = null
onBeforeUnmount(() => {
  releaseListeners()
  localState.node = null
  localState.wire = null
  wirePath.value = ''
})

const nodes = computed(() => props.model.nodes)
const edges = computed(() => props.model.edges)
const selectedId = ref('')
watch(() => props.model.openId, value => { selectedId.value = value || '' }, { immediate: true })
const tip = computed(() => `共 ${nodes.value.length} 个节点 · ${edges.value.length} 条连线`)
/* 标题沿用原 HTML：[T01 · 公路, 承接方式...] 以「 · 」连接 */
const currentTitle = computed(() => {
  const modes = DISPATCH_MODES.filter(mode => nodes.value.some(node => node.id === mode.key)).map(mode => mode.label)
  return [TEMPLATE_TITLE(props.index), ...modes].join(' · ')
})
/* 计划与结算摘要按当前配置即时计算，返回画布时不会停留在初始文案 */
const planSummary = computed(() => planTypesText(props.model.planConfig))
const settleSummary = computed(() => {
  if (!nodes.value.some(node => node.id === 'settle')) return ''
  const objects = settlementObjects(nodes.value)
  return '结算：' + (objects.length ? objects.join(' · ') : '无对象')
})
const byId = id => nodes.value.find(node => node.id === id)
const nodeFoot = node => {
  if (node.id === 'plan') return '计划：' + planSummary.value
  if (node.id === 'settle') return settleSummary.value
  if (node.summary) return node.summary
  if (node.type === 'app') return '应用'
  if (!node.app) return '无表单'
  return `表单字段 ${node.fields.filter(field => field.on).length}/${node.fields.length}`
}

const edgeLines = computed(() => edges.value
  .map(edge => {
    const from = byId(edge.from)
    const to = byId(edge.to)
    return from && to ? { key: `${edge.from}->${edge.to}`, d: edgePath(from, to), from, to } : null
  })
  .filter(Boolean))

/* ---------- 坐标换算（画布内部坐标 → 屏幕坐标） ---------- */
function toContent(event) {
  const inner = innerRef.value
  if (!inner) return { x: 0, y: 0 }
  const rect = inner.getBoundingClientRect()
  const scaleX = inner.offsetWidth ? rect.width / inner.offsetWidth : 1
  const scaleY = inner.offsetHeight ? rect.height / inner.offsetHeight : 1
  return { x: (event.clientX - rect.left) / (scaleX || 1), y: (event.clientY - rect.top) / (scaleY || 1) }
}

function releaseListeners() {
  localState.listeners.forEach(([type, fn]) => document.removeEventListener(type, fn))
  localState.listeners = []
}

function track(type, fn) {
  document.addEventListener(type, fn)
  localState.listeners.push([type, fn])
}

/* ---------- 节点拖动 / 点击打开配置 ---------- */
function onNodePointerDown(event, node) {
  if (event.button !== 0) return
  if (event.target.closest('.fc-port') || event.target.closest('.fc-del')) return
  if (portCapture && portCapture.id === node.id && Date.now() - portCapture.at < 400) return
  releaseListeners()
  const startX = event.clientX
  const startY = event.clientY
  const originX = node.x
  const originY = node.y
  /* 画布可能被横向滚动，拖动的位移以容器滚动量为准（1:1 换算） */
  const scrollLeft = boardRef.value?.scrollLeft || 0
  const scrollTop = boardRef.value?.scrollTop || 0
  const el = event.currentTarget
  let moved = false
  localState.node = { id: node.id, el, moved }
  el.classList.add('is-dragging')
  el.setPointerCapture?.(event.pointerId)

  const onMove = moveEvent => {
    const dx = moveEvent.clientX - startX + ((boardRef.value?.scrollLeft || 0) - scrollLeft)
    const dy = moveEvent.clientY - startY + ((boardRef.value?.scrollTop || 0) - scrollTop)
    if (!moved && Math.abs(dx) + Math.abs(dy) > 3) moved = true
    if (!moved) return
    node.x = Math.max(0, originX + dx)
    node.y = Math.max(0, originY + dy)
    if (localState.node) localState.node.moved = true
  }
  const onUp = () => {
    releaseListeners()
    el.classList.remove('is-dragging')
    el.releasePointerCapture?.(event.pointerId)
    localState.node = null
    if (!moved) emit('select', node.id)
  }
  track('pointermove', onMove)
  track('pointerup', onUp)
  track('pointercancel', onUp)
}

/* ---------- 端口拖出连线 ---------- */
function onPortPointerDown(event, node) {
  if (event.button !== 0) return
  event.stopPropagation()
  portCapture = { id: node.id, at: Date.now() }
  releaseListeners()
  localState.wire = node.id
  wirePath.value = drawPath(node, { x: node.x + NODE_W + 40, y: node.y + NODE_H / 2 })
  const onMove = moveEvent => {
    wirePath.value = drawPath(node, toContent(moveEvent))
  }
  const onUp = upEvent => {
    releaseListeners()
    localState.wire = null
    wirePath.value = ''
    portCapture = null
    const target = document.elementFromPoint(upEvent.clientX, upEvent.clientY)?.closest('.fc-node')
    const targetId = target?.dataset.id
    if (targetId && targetId !== node.id && !edges.value.some(edge => edge.from === node.id && edge.to === targetId)) {
      edges.value.push({ from: node.id, to: targetId })
    }
  }
  track('pointermove', onMove)
  track('pointerup', onUp)
  track('pointercancel', onUp)
}

async function removeNode(node) {
  const blocked = node.id === 'dispatch' && nodes.value.some(item => ['turn', 'internal', 'driver'].includes(item.id))
  if (blocked) {
    try {
      await ElMessageBox.confirm(
        '删除「调度中心」会导致 委外承运商 / 内部调度 / 指派司机 以及 承运商 / 司机结算 不可用，确认删除？',
        '删除节点',
        { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' },
      )
    } catch { return }
  }
  emit('remove', node.id)
}

/* ---------- 节点库：点一下加到画布 ---------- */
function addFromLibrary(item) {
  const model = props.model
  const count = model.nodes.length
  const kind = item.type === 'branch' ? 'branch' : item.type === 'app' ? 'task' : item.type === 'action' ? 'exec' : 'biz'
  const node = createNode({
    id: 'n' + model.addSeq,
    name: item.name,
    app: item.app,
    kind,
    branch: item.type === 'branch',
    type: item.type,
    xy: [60 + (count % 5) * 220, 720],
    fields: item.app ? fieldsFor(item.app) : [],
  })
  model.addSeq += 1
  model.nodes.push(node)
  revealNewNode()
  emit('select', node.id)
}

/* ---------- 自动排列 / 重置 ---------- */
function tidy() {
  props.model.nodes.forEach((node, index) => {
    const pos = POS[node.id]
    if (pos) [node.x, node.y] = pos
    else {
      node.x = 60 + (index % 5) * 220
      node.y = 720
    }
  })
}

/* 从节点库新增后滚到画布底部，保证新节点可见 */
function revealNewNode() {
  nextTick(() => {
    const board = boardRef.value
    if (board) board.scrollTo({ top: board.scrollHeight, behavior: 'smooth' })
  })
}

/* 供父组件在打开/关闭抽屉、切换视图后重算画板尺寸（SVG 尺寸随容器变化） */
function measure() {
  const inner = innerRef.value
  if (!inner) return
  inner.style.width = `${BOARD_W}px`
  inner.style.height = `${BOARD_H}px`
}

defineExpose({ measure, tidy })
</script>

<template>
  <div class="fc-canvas">
    <div class="fc-bar">
      <button type="button" class="fc-bar-back" @click="emit('back')">← 返回汇总</button>
      <span class="fc-bar-current">{{ currentTitle }}</span>
      <button type="button" class="fc-bar-btn" @click="emit('reset')">↺ 重置当前模板</button>
      <button type="button" class="fc-bar-btn" @click="tidy">自动排列</button>
      <span class="fc-bar-tip">{{ tip }}</span>
    </div>
    <div class="fc-main">
      <div class="fc-panel fc-palette">
        <div class="fc-panel-head">节点库 <span class="fc-hint">点一下加到画布</span></div>
        <div class="fc-panel-body">
          <div class="fc-lib">
            <div v-for="group in NODE_LIB" :key="group.group" class="fc-lib-group">
              <div class="fc-lib-title">{{ group.group }}</div>
              <button
                v-for="item in group.items"
                :key="group.group + item.name"
                type="button"
                class="fc-lib-item"
                @click="addFromLibrary(item)"
              >
                <span class="fc-lib-text">
                  <span class="fc-lib-name">{{ item.name }}</span>
                  <span class="fc-lib-app">{{ item.app }}</span>
                </span>
                <span class="fc-lib-plus">＋</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="fc-right">
        <div ref="boardRef" class="fc-board">
          <div ref="innerRef" class="fc-board-inner" :style="{ width: BOARD_W + 'px', height: BOARD_H + 'px' }">
            <svg class="fc-wires" :viewBox="`0 0 ${BOARD_W} ${BOARD_H}`" :width="BOARD_W" :height="BOARD_H">
              <defs>
                <marker id="fc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" fill="#8fa6d4" />
                </marker>
              </defs>
              <path v-for="line in edgeLines" :key="line.key" class="fc-edge" :d="line.d" marker-end="url(#fc-arrow)" />
              <path v-if="wirePath" class="fc-edge fc-edge-temp" :d="wirePath" marker-end="url(#fc-arrow)" />
            </svg>
            <div
              v-for="node in nodes"
              :key="node.id"
              class="fc-node"
              :class="[node.branch ? 'is-branch' : '', node.kind || '', { 'is-selected': selectedId === node.id }]"
              :data-id="node.id"
              :style="{ left: node.x + 'px', top: node.y + 'px' }"
              @pointerdown="onNodePointerDown($event, node)"
            >
              <button type="button" class="fc-del" title="删除节点" @click.stop="removeNode(node)">✕</button>
              <div class="fc-node-row">
                <span class="fc-node-ic">{{ (node.name || '?').slice(0, 1) }}</span>
                <span class="fc-node-name">{{ node.name }}</span>
              </div>
              <div class="fc-node-app">{{ node.app || '—' }}</div>
              <div class="fc-node-foot">{{ nodeFoot(node) }}</div>
              <span class="fc-port fc-port-in" aria-hidden="true" />
              <span class="fc-port fc-port-out" title="拖我连线" @pointerdown.stop="onPortPointerDown($event, node)" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
