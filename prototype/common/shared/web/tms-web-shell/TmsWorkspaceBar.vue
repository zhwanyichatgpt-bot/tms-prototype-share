<script setup>
/**
 * TMS 工作台页签栏：工作台入口 + 当前页面页签 + 关闭入口。
 * 位置与动作通过事件上抛，公共组件不写业务跳转。
 */
import { useSlots } from 'vue'

defineProps({
  tabs: {
    type: Array,
    default: () => [{ key: 'transportTask', label: '运输任务' }],
  },
  activeKey: { type: String, default: '' },
  closable: { type: Boolean, default: true },
  showHome: { type: Boolean, default: true },
  /** 页签样式：design（设计稿）/ business（平直）/ workbench（斜肩） */
  variant: { type: String, default: 'design' },
})
const emit = defineEmits(['go-workbench', 'switch-tab', 'close-tab'])
const slots = useSlots()
</script>

<template>
  <div class="tms-workbar" :class="`tms-workbar--${variant}`">
    <button v-if="showHome" type="button" class="tms-workbar-home" @click="emit('go-workbench')">
      <span v-if="slots['home-icon'] || variant === 'workbench'" class="tms-workbar-home-icon">
        <slot name="home-icon"><img src="/bulk-dispatch-assets/home-grid.svg" alt="" width="16" height="16" /></slot>
      </span>
      <span class="tms-workbar-home-text">工作台</span>
    </button>

    <div class="tms-workbar-tabs">
      <div
        v-for="tab in tabs"
        :key="tab.key"
        class="tms-workbar-tab"
        :class="{ active: tab.key === activeKey }"
        @click="emit('switch-tab', tab.key)"
      >
        <span class="tms-workbar-tab-label">{{ tab.label }}</span>
        <button
          v-if="closable"
          type="button"
          class="tms-workbar-tab-close"
          aria-label="关闭页签"
          @click.stop="emit('close-tab', tab.key)"
        >
          <span class="tms-workbar-tab-close-icon" aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>
</template>

<style>
.tms-workbar {
  position: relative;
  left: 48px;
  top: 0;
  width: 1872px;
  height: var(--tms-workbar-height);
  background-color: rgba(0, 0, 0, 0.06);
  border-radius: 12px 0 0 0;
}

.tms-workbar-home {
  position: absolute;
  left: 48px;
  top: 0;
  height: 100%;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--tms-text-muted);
  padding: 0;
}

.tms-workbar-home-icon {
  width: 16px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.tms-workbar-home-text {
  font-size: 16px;
  font-weight: 700;
}

.tms-workbar-tabs {
  position: absolute;
  left: 217px;
  top: 0;
  height: 100%;
  width: 202px;
  display: block;
}

.tms-workbar-tab {
  position: relative;
  display: block;
  width: 202px;
  height: 100%;
  padding: 0;
  background: url('/tms-web-shell-assets/Vector_26_176.svg') center / 202px 36px no-repeat;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}

.tms-workbar-tab-label {
  position: absolute;
  left: 59px;
  top: 7px;
  font-size: 16px;
  font-weight: 700;
  color: var(--tms-text-primary);
}

.tms-workbar-tab-close {
  position: absolute;
  left: 160px;
  top: 13px;
  width: 10px;
  height: 10px;
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 0;
}

.tms-workbar-tab-close-icon {
  position: absolute;
  inset: 0;
}
.tms-workbar-tab-close-icon::before,
.tms-workbar-tab-close-icon::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 10px;
  height: 1.5px;
  border-radius: 2px;
  background-color: var(--tms-text-primary);
}
.tms-workbar-tab-close-icon::before {
  transform: translate(-50%, -50%) rotate(45deg);
}
.tms-workbar-tab-close-icon::after {
  transform: translate(-50%, -50%) rotate(-45deg);
}

/* =====================================================
 * business 规格：真实业务系统页签栏（白底、页签自然宽度）
 * ===================================================== */
.tms-workbar--business,
.tms-workbar--workbench {
  left: 64px;
  width: 1856px;
  background-color: #ffffff;
  border-radius: 0;
}

.tms-workbar--business .tms-workbar-tabs,
.tms-workbar--workbench .tms-workbar-tabs {
  left: 0;
  width: auto;
  display: flex;
  align-items: stretch;
}

.tms-workbar--business .tms-workbar-tab,
.tms-workbar--workbench .tms-workbar-tab {
  width: auto;
  min-width: 120px;
  padding: 0 30px;
  background: transparent;
}

.tms-workbar--business .tms-workbar-tab.active {
  background-color: #f5f5f5;
}

.tms-workbar--business .tms-workbar-tab-label,
.tms-workbar--workbench .tms-workbar-tab-label {
  position: static;
  display: inline-block;
  line-height: 36px;
  font-size: 14px;
  font-weight: 400;
  color: #333333;
}

.tms-workbar--business .tms-workbar-tab-close,
.tms-workbar--workbench .tms-workbar-tab-close {
  position: static;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  margin-left: 14px;
  vertical-align: middle;
}

.tms-workbar--business .tms-workbar-tab-close-icon,
.tms-workbar--workbench .tms-workbar-tab-close-icon {
  position: relative;
  inset: auto;
  width: 16px;
  height: 16px;
}

.tms-workbar--workbench {
  border-radius: 12px 0 0;
  background: rgb(0 0 0 / 6%);
}
.tms-workbar--workbench .tms-workbar-home {
  color: var(--tms-text-muted);
  font-family: 'PingFang SC', system-ui, sans-serif;
}
.tms-workbar--workbench .tms-workbar-tabs { left: 153px; }
.tms-workbar--workbench .tms-workbar-tab.active {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 202px;
  background: url('/tms-web-shell-assets/Vector_26_176.svg') center / 202px 36px no-repeat;
}
.tms-workbar--workbench .tms-workbar-tab-label {
  color: var(--tms-text-primary);
  font: 600 16px/22px 'PingFang SC', system-ui, sans-serif;
}
.tms-workbar--workbench .tms-workbar-tab-close { flex: 0 0 16px; margin: 0; }
.tms-workbar--workbench .tms-workbar-tab-close-icon { width: 10px; height: 10px; }
.tms-workbar--workbench .tms-workbar-tab-close-icon::before,
.tms-workbar--workbench .tms-workbar-tab-close-icon::after { width: 8px; }
</style>
