<script setup>
import { computed, ref } from 'vue'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { SCENARIO_INDEX, SCENARIO_NAME, TEMPLATES } from './flow-data.js'

const emit = defineEmits(['open'])

const rows = [{
  id: TEMPLATES[SCENARIO_INDEX].id,
  scene: SCENARIO_NAME,
  mode: '委外承运商、直接指派司机',
  path: '委外先生成运输任务，直派直接进入装货。卸货后生成运单、复核并按对象结算。',
}]

const page = ref(1)
const pageSize = ref(10)
const visibleRows = computed(() => rows.slice((page.value - 1) * pageSize.value, page.value * pageSize.value))
</script>

<template>
  <section class="fc-summary" aria-label="公路运输流程汇总">
    <div class="fc-summary-toolbar">
      <el-button type="primary">新增</el-button>
    </div>
    <el-table
      :data="visibleRows"
      row-key="id"
      class="fc-summary-table"
      stripe
      empty-text="暂无流程"
    >
      <el-table-column prop="scene" label="业务场景" min-width="152" header-align="center" show-overflow-tooltip />
      <el-table-column prop="mode" label="调度承接方式" min-width="195" header-align="center" show-overflow-tooltip />
      <el-table-column prop="path" label="单据流转" min-width="240" header-align="center" show-overflow-tooltip />
      <el-table-column label="操作" width="116" header-align="center">
        <template #default="{ row }">
          <el-button type="primary" link @click="emit('open', row.id)">查看流程</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-config-provider :locale="zhCn">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50]"
        :total="rows.length"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="page = 1"
      />
    </el-config-provider>
  </section>
</template>
