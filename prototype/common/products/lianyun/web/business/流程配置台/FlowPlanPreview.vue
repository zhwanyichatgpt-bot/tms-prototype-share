<script setup>
/**
 * 流程配置台 · 「预览新增计划页」（原 HTML planFormHTML 预览层）。
 * 依据计划字段设计器的当前选择展示计划页示例；在框架内容区内覆盖，不另开页面。
 */
import { computed } from 'vue'
import { PLAN_PREVIEW } from './flow-data.js'

const props = defineProps({ model: { type: Object, required: true }, type: { type: String, default: 'ordinary' } })
const emit = defineEmits(['close'])

const multi = computed(() => props.type === 'multi')
const container = computed(() => props.type === 'container')
const typeLabel = computed(() => PLAN_PREVIEW.typeLabel(props.type))
const stops = computed(() => PLAN_PREVIEW.stops(multi.value).map(kind => ({ kind, load: kind === '装货' })))
const fields = computed(() => (props.model.planConfig.state[props.type] || []).filter(field => field.on))
</script>

<template>
  <div class="fc-preview-root">
    <button type="button" class="fc-preview-mask" aria-label="关闭预览" @click="emit('close')" />
    <div class="fc-preview-box" role="dialog" aria-label="新增计划预览">
      <header class="fc-preview-head">
        <h3>新增计划</h3>
        <span class="fc-preview-type">{{ typeLabel }}</span>
        <span class="fc-preview-fields">已启用字段 {{ fields.length }} 个</span>
        <button type="button" class="fc-drawer-close" aria-label="关闭" @click="emit('close')">✕</button>
      </header>
      <div class="fc-preview-body">
        <section class="fc-preview-sec">
          <h4>基础信息</h4>
          <div class="fc-preview-grid">
            <div class="fc-fld"><label>计划名称<span class="fc-rq">*</span></label><input type="text" placeholder="请输入" /></div>
            <div class="fc-fld">
              <label>托运企业<span class="fc-rq">*</span></label>
              <select><option v-for="name in PLAN_PREVIEW.companies" :key="name">{{ name }}</option></select>
            </div>
            <div class="fc-fld"><label>联系人</label><input type="text" placeholder="请输入" /></div>
            <div class="fc-fld"><label>联系电话</label><input type="text" placeholder="请输入" /></div>
            <div class="fc-fld">
              <label>业务员</label>
              <select><option v-for="name in PLAN_PREVIEW.operators" :key="name">{{ name }}</option></select>
            </div>
            <div class="fc-fld"><label>备注</label><input type="text" placeholder="请输入" /></div>
          </div>
          <div v-if="container" class="fc-preview-grid fc-preview-grid-second">
            <div class="fc-fld"><label>箱号<span class="fc-rq">*</span></label><input type="text" placeholder="请输入" /></div>
            <div class="fc-fld">
              <label>箱型尺寸<span class="fc-rq">*</span></label>
              <select><option v-for="item in PLAN_PREVIEW.boxTypes" :key="item">{{ item }}</option></select>
            </div>
            <div class="fc-fld">
              <label>计费方式</label>
              <select><option v-for="item in PLAN_PREVIEW.containerBilling" :key="item">{{ item }}</option></select>
            </div>
          </div>
        </section>

        <section class="fc-preview-sec">
          <h4>收发信息</h4>
          <div class="fc-preview-carpool">
            是否拼车：
            <label class="fc-rd"><input type="radio" :name="'fc-carpool-' + type" checked /> 允许</label>
            <label class="fc-rd"><input type="radio" :name="'fc-carpool-' + type" /> 不允许</label>
            <span class="fc-hint">{{ PLAN_PREVIEW.carpoolHint }}</span>
          </div>
          <div v-for="(stop, index) in stops" :key="index" class="fc-stop" :class="stop.load ? 'is-load' : 'is-unload'">
            <div class="fc-stop-mark">{{ stop.load ? '装' : '卸' }}</div>
            <div class="fc-stop-card">
              <div class="fc-stop-grid">
                <div class="fc-fld">
                  <label>{{ stop.load ? '装货地' : '卸货地' }}<span class="fc-rq">*</span></label>
                  <select><option v-for="place in PLAN_PREVIEW.places" :key="place">{{ place }}</option></select>
                </div>
                <div class="fc-fld">
                  <label>{{ stop.load ? '装货时间' : '卸货时间' }}<span class="fc-rq">*</span></label>
                  <input type="datetime-local" />
                </div>
                <div class="fc-fld"><label>联系人</label><input type="text" placeholder="请输入" /></div>
                <div class="fc-fld"><label>联系电话</label><input type="text" placeholder="请输入" /></div>
              </div>
              <div class="fc-stop-row">
                <label v-if="!multi" class="fc-rd"><input type="checkbox" /> 数据不限</label>
                <span class="fc-fence">围栏 <span class="fc-switch" /><select><option v-for="fence in PLAN_PREVIEW.fences" :key="fence">{{ fence }}</option></select></span>
              </div>
              <div v-if="stop.load" class="fc-cargo-wrap">
                <table class="fc-cargo">
                  <thead>
                    <tr>
                      <th v-if="!multi">货品编号</th>
                      <th>货品</th><th>体积(m³)</th><th>重量(吨)</th><th>数量</th><th>单价(元)</th><th>总价(元)</th><th>包装</th><th>备注</th><th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td v-if="!multi">{{ PLAN_PREVIEW.cargoSample.code }}</td>
                      <td>{{ PLAN_PREVIEW.cargoSample.name }}</td>
                      <td>{{ PLAN_PREVIEW.cargoSample.volume }}</td>
                      <td>{{ PLAN_PREVIEW.cargoSample.weight }}</td>
                      <td>{{ PLAN_PREVIEW.cargoSample.quantity }}</td>
                      <td>{{ PLAN_PREVIEW.cargoSample.price }}</td>
                      <td>{{ PLAN_PREVIEW.cargoSample.total }}</td>
                      <td>{{ PLAN_PREVIEW.cargoSample.packaging }}</td>
                      <td>{{ PLAN_PREVIEW.cargoSample.remark }}</td>
                      <td><span class="fc-link">完成</span></td>
                    </tr>
                  </tbody>
                </table>
                <button type="button" class="fc-add-cargo">＋ 添加货品</button>
              </div>
            </div>
          </div>
        </section>

        <section class="fc-preview-sec">
          <h4>费用信息</h4>
          <div class="fc-fee-head">
            <strong>货主费用设置</strong><span class="fc-switch" />
            <span class="fc-hint">无上游货主（或为本企业），无需设置货主结算费用</span>
          </div>
          <div class="fc-fee-head"><strong>司机费用设置</strong><span class="fc-switch on" /></div>
          <div class="fc-fee-type">
            <span>计费类型</span>
            <label class="fc-rd"><input type="radio" :name="'fc-feetype-' + type" checked /> 模板计费</label>
            <label class="fc-rd"><input type="radio" :name="'fc-feetype-' + type" /> 单位计费</label>
          </div>
          <div class="fc-preview-grid3">
            <div class="fc-fld">
              <label>计费模板</label>
              <select><option v-for="item in PLAN_PREVIEW.feeTemplates" :key="item">{{ item }}</option></select>
            </div>
            <div class="fc-fld">
              <label>计费条件</label>
              <select><option v-for="item in PLAN_PREVIEW.feeConditions" :key="item">{{ item }}</option></select>
            </div>
            <div class="fc-fld">
              <label>计费依据</label>
              <select><option v-for="item in PLAN_PREVIEW.feeBases" :key="item">{{ item }}</option></select>
            </div>
          </div>
          <div class="fc-fee-line"><span>基础运费</span><strong>{{ PLAN_PREVIEW.baseFee }}</strong></div>
          <div class="fc-fee-head fc-fee-head-second"><strong>货品路耗扣罚规则</strong></div>
          <div class="fc-preview-grid3">
            <div class="fc-fld">
              <label>扣罚规则</label>
              <select><option v-for="item in PLAN_PREVIEW.lossRules" :key="item">{{ item }}</option></select>
            </div>
          </div>
        </section>
      </div>
      <footer class="fc-preview-foot">
        <button type="button" class="fc-plain" @click="emit('close')">取消</button>
        <button type="button" class="fc-plain" @click="emit('close')">存草稿</button>
        <button type="button" class="fc-primary" @click="emit('close')">提交</button>
      </footer>
    </div>
  </div>
</template>
