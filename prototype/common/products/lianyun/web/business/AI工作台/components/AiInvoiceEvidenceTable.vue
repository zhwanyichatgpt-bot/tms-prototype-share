<script setup>
import { invoice, money, rowById, totalCents } from '../evidence-card-data.js'
defineProps({ ids: { type: Array, default: () => invoice.rows.map(row => row[0]) }, highlight: { type: Array, default: () => [] } })
</script>
<template>
  <table class="invoice-evidence-table" aria-label="账单逐行依据">
    <thead><tr><th v-for="column in invoice.columns" :key="column">{{ column }}</th></tr></thead>
    <tbody><tr v-for="id in ids" :id="`invoice-row-${id}`" :key="id" :class="{ highlight: highlight.includes(id) }"><td v-for="(value, index) in rowById.get(id)" :key="index" :class="{ money: [7, 8, 9].includes(index) }">{{ index === 9 ? money(value) : value ?? '/' }}</td></tr></tbody>
    <tfoot v-if="ids.length === invoice.rows.length"><tr><th colspan="7">{{ ids.length }} 笔合计</th><td></td><td></td><th class="money">{{ money(totalCents / 100) }}</th><td></td></tr></tfoot>
  </table>
</template>
<style scoped>
.invoice-evidence-table { width:100%;border-collapse:collapse;font-size:14px;line-height:1.7;table-layout:auto; }
th { text-align:left;font-weight:500;color:#5c718f;background:#f2f6fc; }
td,th { padding:9px 8px;border:1px solid #e6ebf2;overflow-wrap:anywhere; }
.highlight { background:#fff6e8;box-shadow:inset 3px 0 #e6ad55; }
.money { text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums; }
</style>
