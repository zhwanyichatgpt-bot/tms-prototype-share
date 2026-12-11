<script setup>
/**
 * 流程配置台 · 节点配置抽屉（原 HTML 侧滑抽屉）。
 * 在框架内容区内打开（append-to-body=false），不产生二套顶部或全局遮罩。
 * 覆盖四类配置：计划字段设计器、调度中心承接方式、运输结算对象、扫码接单、通用应用型节点、表单型节点的字段绑定。
 */
import { computed, reactive, ref } from 'vue'
import {
  APPS, APP_UI, DISPATCH_MODES, PC_CTRLS, PC_CTRL_DEFAULT, PC_POOLS, POS, appCols, appFeats, appOps, appRules,
  clone, fieldsFor, pcF,
} from './flow-data.js'

const props = defineProps({ model: { type: Object, required: true }, nodeId: { type: String, default: '' } })
const emit = defineEmits(['close', 'preview', 'remove'])

/* 抽屉草稿：所有输入先写草稿，切换节点时整体重建，避免残留上一节点状态 */
const draft = reactive({
  name: '',
  app: '',
  fields: [],
  objects: {},
  modules: [],
  scanModules: [],
  scanFields: [],
  scanValidity: '',
  planActive: 'ordinary',
  planTypes: [],
  planState: {},
})

const node = computed(() => props.model.nodes.find(item => item.id === props.nodeId) || null)
/* 结算对象挂在流程里的运输结算节点上（即使当前打开的是别的节点） */
const settleNode = computed(() => props.model.nodes.find(item => item.id === 'settle') || null)
/* 承接方式开关按「当前节点的承接路径」判断，未指定时回落到流程级判断 */
const isPathMode = key => props.model.nodes.some(item => item.id === key)

const drawerKind = computed(() => {
  if (!node.value) return ''
  if (node.value.id === 'plan') return 'plan'
  if (node.value.type === 'app') return 'app'
  return 'form'
})
const isWide = computed(() => drawerKind.value === 'plan' || drawerKind.value === 'app')
const drawerTitle = computed(() => {
  if (!node.value) return '节点设置'
  if (drawerKind.value === 'plan') return '节点配置 · 创建计划'
  if (drawerKind.value === 'app') return '应用配置 · ' + (draft.name || node.value.name)
  return '节点设置 · ' + (draft.name || node.value.name)
})
const drawerSub = computed(() => {
  if (!node.value) return ''
  if (drawerKind.value === 'plan') return '计划类型（可多选）+ 各类型表单字段（字段设计器）'
  if (node.value.id === 'dispatch') return '勾选本流程可用的承接方式，画布同步显示对应路径。'
  if (node.value.app === '运输结算') return '结算对象勾选（受上游承接 / 托运方依赖约束）'
  if (node.value.app === '扫码接单') return '应用型：二维码接单功能 + 二维码外观 / 展示字段'
  if (drawerKind.value === 'app') return '应用型：配功能/操作/规则/权限（不是表单字段）'
  return '绑定应用 + 配置这个环节表单的字段'
})

const SCAN_FIELD_OPTIONS = ['计划号', '货品', '装货地', '卸货地', '数量/重量', '联系人', '联系电话', '运费单价']
const SCAN_MODULE_OPTIONS = ['生成计划二维码', '司机扫码接单', '接单需审核']

function rebuild() {
  const current = node.value
  if (!current) return
  draft.name = current.name
  draft.app = current.app || ''
  draft.fields = clone(current.fields || [])
  draft.objects = { ...(current.objects || {}) }
  const appUi = current.type === 'app'
    ? (APP_UI[current.app] || { modules: appFeats(current.app || current.name), ops: appOps(current.app), cols: appCols(current.app), rules: appRules(current.app) })
    : { modules: [] }
  draft.modules = appUi.modules.map(name => ({ name, on: true }))
  draft.scanModules = SCAN_MODULE_OPTIONS.map((name, i) => ({ name, on: i < 3 }))
  draft.scanFields = SCAN_FIELD_OPTIONS.map((name, i) => ({ name, on: i < 5 }))
  draft.scanValidity = '生成后 24 小时'
  const plan = props.model.planConfig
  draft.planActive = plan.active
  draft.planTypes = clone(plan.types)
  draft.planState = clone(plan.state)
}
rebuild()

/* ---------- 节点名称即时同步到画布 ---------- */
function commitName() {
  if (!node.value) return
  node.value.name = draft.name
}

function commitFields() {
  if (!node.value) return
  node.value.fields = clone(draft.fields)
}

function changeApp() {
  if (!node.value) return
  node.value.app = draft.app
  node.value.fields = fieldsFor(draft.app)
  draft.fields = clone(node.value.fields)
  draft.modules = (APP_UI[draft.app] ? APP_UI[draft.app].modules : appFeats(draft.app)).map(name => ({ name, on: true }))
}

function addField() {
  draft.fields.push({ name: '新字段', on: true, req: false, alias: '' })
  commitFields()
}
function removeField(index) {
  draft.fields.splice(index, 1)
  commitFields()
}

/* ---------- 计划字段设计器 ---------- */
const planEnabledTypes = computed(() => draft.planTypes.filter(type => type.enabled))
const planFields = computed(() => draft.planState[draft.planActive] || [])
const planPool = computed(() => {
  const used = new Set(planFields.value.map(field => field.name))
  return (PC_POOLS[draft.planActive] || []).filter(name => !used.has(name))
})

function syncPlan() {
  const plan = props.model.planConfig
  plan.types = clone(draft.planTypes)
  plan.state = clone(draft.planState)
  plan.active = draft.planActive
}

function togglePlanType(type) {
  const enabledCount = draft.planTypes.filter(item => item.enabled).length
  if (type.enabled && enabledCount <= 1) return
  type.enabled = !type.enabled
  if (!type.enabled && draft.planActive === type.key) {
    const next = draft.planTypes.find(item => item.enabled)
    if (next) draft.planActive = next.key
  }
  syncPlan()
}
function pickPlanType(key) {
  draft.planActive = key
}
function addPlanField(name) {
  const ctrl = PC_CTRL_DEFAULT[name] || '文本'
  const options = name === '运输类型' ? ['整车', '散货'] : null
  draft.planState[draft.planActive].push(pcF(name, ctrl, options, false))
  syncPlan()
}
function movePlanField(index, delta) {
  const list = draft.planState[draft.planActive]
  const target = index + delta
  if (target < 0 || target >= list.length) return
  const [moved] = list.splice(index, 1)
  list.splice(target, 0, moved)
  syncPlan()
}
function removePlanField(index) {
  draft.planState[draft.planActive].splice(index, 1)
  syncPlan()
}
function touchPlanField() {
  syncPlan()
}

/* ---------- 调度中心：承接方式开关 ---------- */
const modeChecked = key => isPathMode(key)
/* 指示状态保持同步：点击后勾选态与画布是否已有该节点一致（最少保留一种承接方式） */
function toggleMode(mode) {
  const checked = isPathMode(mode.key)
  const activeModes = DISPATCH_MODES.filter(item => isPathMode(item.key))
  if (checked && activeModes.length === 1) return
  const model = props.model
  const remove = id => emit('remove', id)
  const has = id => model.nodes.some(item => item.id === id)
  if (!checked) {
    const [x, y] = POS[mode.key]
    model.nodes.push({
      id: mode.key, name: mode.label, app: '运输任务', kind: 'branch', branch: true, type: 'branch',
      x, y, fields: fieldsFor('运输任务'), summary: '', objects: null,
    })
    if (mode.key !== 'driver' && !has('task')) {
      const [tx, ty] = POS.task
      model.nodes.push({
        id: 'task', name: '运输任务', app: '运输任务', kind: 'task', branch: false, type: 'app',
        x: tx, y: ty, fields: fieldsFor('运输任务'), summary: '', objects: null,
      })
      model.edges.push({ from: 'task', to: 'load' })
    }
    model.edges.push({ from: node.value.id, to: mode.key }, { from: mode.key, to: mode.key === 'driver' ? 'load' : 'task' })
  } else {
    remove(mode.key)
    if (!has('turn') && !has('internal')) remove('task')
  }
}

/* ---------- 运输结算：结算对象 ---------- */
const settleDeps = computed(() => {
  const has = id => props.model.nodes.some(item => item.id === id)
  const scan = props.model.nodes.some(item => (item.name || '').includes('扫码'))
  return [
    { key: 'consign', module: '与托运企业结算', ok: has('consign'), need: '托运单/托运方' },
    { key: 'turn', module: '与承运商结算', ok: has('turn'), need: '委外承运商' },
    { key: 'driver', module: '与司机结算', ok: has('driver') || scan, need: '指派司机 / 扫码接单' },
  ]
})
function toggleObject(key) {
  if (!settleNode.value) return
  const next = draft.objects[key] !== false
  settleNode.value.objects = { ...(settleNode.value.objects || {}), [key]: !next }
  draft.objects = { ...settleNode.value.objects }
}

/* ---------- 扫码接单外观配置 ---------- */
const scanAtLeastOne = computed(() => draft.scanFields.some(field => field.on))
</script>

<template>
  <div v-if="node" class="fc-drawer-root">
    <button type="button" class="fc-drawer-mask" aria-label="关闭配置" @click="emit('close')" />
    <aside class="fc-drawer" :class="{ 'is-wide': isWide }">
      <header class="fc-drawer-head">
        <div>
          <div class="fc-drawer-title">{{ drawerTitle }}</div>
          <div class="fc-drawer-sub">{{ drawerSub }}</div>
        </div>
        <button type="button" class="fc-drawer-close" aria-label="关闭" @click="emit('close')">✕</button>
      </header>
      <div class="fc-drawer-body">
        <!-- 计划：字段设计器 -->
        <template v-if="drawerKind === 'plan'">
          <section class="fc-sec">
            <h4 class="fc-sec-title">允许的计划类型</h4>
            <div class="fc-plan-types">
              <label v-for="type in draft.planTypes" :key="type.key" class="fc-plan-type" :class="{ on: type.enabled }">
                <input type="checkbox" :checked="type.enabled" @change="togglePlanType(type)" />
                <span class="fc-plan-type-text">
                  <span class="fc-plan-type-name">{{ type.name }}</span>
                  <span class="fc-plan-type-desc">{{ type.desc }}</span>
                </span>
              </label>
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">表单字段（按类型配置）</h4>
            <div class="fc-plan-tabs">
              <button
                v-for="type in planEnabledTypes"
                :key="type.key"
                type="button"
                class="fc-plan-tab"
                :class="{ active: draft.planActive === type.key }"
                @click="pickPlanType(type.key)"
              >{{ type.name.split('（')[0] }}</button>
            </div>
            <div class="fc-plan-pool">
              <template v-if="planPool.length">
                <button v-for="name in planPool" :key="name" type="button" class="fc-plan-chip" @click="addPlanField(name)">＋ {{ name }}</button>
              </template>
              <span v-else class="fc-empty">全部字段已加入</span>
            </div>
            <div class="fc-field-list">
              <div v-for="(field, index) in planFields" :key="field.name + index" class="fc-field-row fc-plan-row">
                <label class="fc-check" title="显示">
                  <input v-model="field.on" type="checkbox" @change="touchPlanField" />显
                </label>
                <span class="fc-field-name" :title="field.name">{{ field.name }}</span>
                <label class="fc-check">
                  <input v-model="field.req" type="checkbox" @change="touchPlanField" />必填
                </label>
                <input v-model="field.alias" class="fc-alias" placeholder="别名" :aria-label="field.name + ' 别名'" @input="touchPlanField" />
                <select v-model="field.ctrl" class="fc-ctrl" :aria-label="field.name + ' 控件'" @change="touchPlanField">
                  <option v-for="ctrl in PC_CTRLS" :key="ctrl" :value="ctrl">{{ ctrl }}</option>
                </select>
                <button type="button" class="fc-icon-btn" title="上移" @click="movePlanField(index, -1)">↑</button>
                <button type="button" class="fc-icon-btn" title="下移" @click="movePlanField(index, 1)">↓</button>
                <button type="button" class="fc-icon-btn is-danger" title="删除" @click="removePlanField(index)">✕</button>
              </div>
              <div v-if="!planFields.length" class="fc-empty">暂无字段，从上方字段池添加</div>
            </div>
          </section>
          <section class="fc-sec">
            <button type="button" class="fc-preview-btn" @click="emit('preview', draft.planActive)">预览新增计划页 →</button>
          </section>
        </template>

        <!-- 调度中心：承接方式 -->
        <template v-else-if="node.id === 'dispatch'">
          <section class="fc-sec">
            <h4 class="fc-sec-title">承接方式</h4>
            <div class="fc-mode-list">
              <label v-for="mode in DISPATCH_MODES" :key="mode.key" class="fc-mode">
                <input type="checkbox" :checked="modeChecked(mode.key)" @change="toggleMode(mode)" />
                <span class="fc-mode-label">{{ mode.label }}</span>
                <span class="fc-mode-next">· {{ mode.next }}</span>
              </label>
            </div>
          </section>
        </template>

        <!-- 运输结算：结算对象 -->
        <template v-else-if="node.app === '运输结算'">
          <section class="fc-sec">
            <div class="fc-field-row is-block">
              <label class="fc-label">节点名称</label>
              <input v-model="draft.name" class="fc-input" aria-label="节点名称" @input="commitName" />
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">结算对象（开关 · 受依赖约束）</h4>
            <div class="fc-field-list">
              <div v-for="dep in settleDeps" :key="dep.key" class="fc-field-row">
                <label class="fc-check" :class="{ 'is-disabled': !dep.ok }">
                  <input
                    type="checkbox"
                    :checked="dep.ok && draft.objects[dep.key] !== false"
                    :disabled="!dep.ok"
                    @change="toggleObject(dep.key)"
                  />
                  {{ dep.module }}
                </label>
                <span v-if="!dep.ok" class="fc-need">需先有：{{ dep.need }}</span>
              </div>
              <div v-if="settleDeps.every(dep => !dep.ok)" class="fc-hint-line">当前流程没有可结算对象（无托运方 / 委外 / 指派）</div>
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">操作项（按钮）</h4>
            <div class="fc-chips">
              <span v-for="op in appOps('运输结算')" :key="op" class="fc-chip">{{ op }}</span>
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">数据 / 角色权限</h4>
            <div class="fc-chips"><span class="fc-chip">按角色可见</span><span class="fc-chip">数据权限</span></div>
          </section>
        </template>

        <!-- 扫码接单：二维码配置 -->
        <template v-else-if="node.app === '扫码接单'">
          <section class="fc-sec">
            <div class="fc-field-row is-block">
              <label class="fc-label">节点名称</label>
              <input v-model="draft.name" class="fc-input" aria-label="节点名称" @input="commitName" />
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">功能模块（开关）</h4>
            <div class="fc-field-list">
              <div v-for="item in draft.scanModules" :key="item.name" class="fc-field-row">
                <label class="fc-check"><input v-model="item.on" type="checkbox" /> {{ item.name }}</label>
              </div>
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">二维码配置</h4>
            <div class="fc-field-row is-block">
              <label class="fc-label">二维码 Logo</label>
              <div class="fc-upload-placeholder">＋ 上传 Logo（占位）</div>
            </div>
            <div class="fc-field-row is-block">
              <label class="fc-label">展示字段（司机扫码页展示哪些信息）</label>
              <div class="fc-chips">
                <label v-for="field in draft.scanFields" :key="field.name" class="fc-chip is-clickable">
                  <input v-model="field.on" type="checkbox" /> {{ field.name }}
                </label>
              </div>
              <div v-if="!scanAtLeastOne" class="fc-hint-line">至少展示一个字段</div>
            </div>
            <div class="fc-field-row is-block">
              <label class="fc-label">接单有效期</label>
              <input v-model="draft.scanValidity" class="fc-input" aria-label="接单有效期" />
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">操作项（按钮）</h4>
            <div class="fc-chips">
              <span class="fc-chip">生成二维码</span><span class="fc-chip">预览</span><span class="fc-chip">下载</span>
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">数据 / 角色权限</h4>
            <div class="fc-chips"><span class="fc-chip">按角色可见</span><span class="fc-chip">数据权限</span></div>
          </section>
        </template>

        <!-- 通用应用型节点 -->
        <template v-else-if="drawerKind === 'app'">
          <section class="fc-sec">
            <div class="fc-field-row is-block">
              <label class="fc-label">节点名称</label>
              <input v-model="draft.name" class="fc-input" aria-label="节点名称" @input="commitName" />
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">功能模块（开关）</h4>
            <div class="fc-field-list">
              <div v-for="item in draft.modules" :key="item.name" class="fc-field-row">
                <label class="fc-check"><input v-model="item.on" type="checkbox" /> {{ item.name }}</label>
              </div>
            </div>
          </section>
          <section v-if="appOps(node.app).length" class="fc-sec">
            <h4 class="fc-sec-title">操作项（按钮）</h4>
            <div class="fc-chips">
              <span v-for="op in appOps(node.app)" :key="op" class="fc-chip">{{ op }}</span>
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">列表列（表格列）</h4>
            <div class="fc-chips">
              <span v-for="col in appCols(node.app)" :key="col" class="fc-chip">{{ col }}</span>
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">业务规则</h4>
            <div class="fc-chips">
              <span v-for="rule in appRules(node.app)" :key="rule" class="fc-chip">{{ rule }}</span>
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">数据 / 角色权限</h4>
            <div class="fc-chips"><span class="fc-chip">按角色可见</span><span class="fc-chip">数据权限</span></div>
          </section>
        </template>

        <!-- 表单型节点：绑定应用 + 字段 -->
        <template v-else>
          <section class="fc-sec">
            <div class="fc-field-row is-block">
              <label class="fc-label">节点名称</label>
              <input v-model="draft.name" class="fc-input" aria-label="节点名称" @input="commitName" />
            </div>
            <div class="fc-field-row is-block">
              <label class="fc-label">绑定应用（这个环节用哪个应用）</label>
              <select v-model="draft.app" class="fc-input" aria-label="绑定应用" @change="changeApp">
                <option v-for="app in APPS" :key="app" :value="app">{{ app }}</option>
              </select>
            </div>
          </section>
          <section class="fc-sec">
            <h4 class="fc-sec-title">表单字段（该环节表单显示什么）</h4>
            <div class="fc-field-list">
              <div v-for="(field, index) in draft.fields" :key="field.name + index" class="fc-field-row">
                <label class="fc-check">
                  <input v-model="field.on" type="checkbox" @change="commitFields" />显
                </label>
                <span class="fc-field-name" :title="field.name">{{ field.name }}</span>
                <label class="fc-check">
                  <input v-model="field.req" type="checkbox" @change="commitFields" />必填
                </label>
                <input v-model="field.alias" class="fc-alias" placeholder="别名" :aria-label="field.name + ' 别名'" @input="commitFields" />
                <button type="button" class="fc-icon-btn is-danger" title="删除" @click="removeField(index)">✕</button>
              </div>
            </div>
            <button type="button" class="fc-add-field" @click="addField">＋ 添加字段</button>
          </section>
        </template>
      </div>
      <footer class="fc-drawer-foot">
        <span class="fc-drawer-tip">配置即时生效，返回汇总后再进入仍保留本次改动</span>
        <button type="button" class="fc-primary" @click="emit('close')">完成</button>
      </footer>
    </aside>
  </div>
</template>
