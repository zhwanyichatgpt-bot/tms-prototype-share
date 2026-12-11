// AI 调度首页演示卡数据：按用户提供的调度卡设计图（2026-12-11）整理。
// 左侧沿用已有“山圩-广迪”客户原话；车辆、司机、已排任务与回程货源为原型示例，不代表真实运力或测算结果。
import { originalMessage } from './dispatch-card-data.js'

export { originalMessage }

// 时间轴范围（小时），刻度每 2 小时一格
export const timeline = { start: 7, end: 19, ticks: [8, 10, 12, 14, 16, 18] }

// 口径：客户只有 1 条用车需求（11月30日 08:00 山圩装货，约 5 吨）。三行是当天的候选车辆及其已排任务，
// AI 在其中为这条需求选车。山圩→中泰产业园按约 70 公里、行驶约 1.5 小时估算，装货 1 小时、卸货 0.5 小时，上线前以地图测距为准。
export const need = { date: '11月30日', pickup: 8, tons: 5, km: 70 }
const vehicles = [
  { plate: '桂F·8D326', driver: '李师傅', model: '4.2米平板', capacity: 6 },
  { plate: '桂F·5F781', driver: '王师傅', model: '6.8米高栏', capacity: 10 },
  { plate: '桂A·3K912', driver: '陈师傅', model: '9.6米高栏', capacity: 15 },
]
const newTrip = { from: 8, to: 11, text: '山圩→广迪 约5吨', color: 'blue', fresh: true }
const existing = [
  [{ from: 13.5, to: 16.5, text: '已排 崇左→宁明', color: 'gray' }],
  [{ from: 7, to: 11.5, text: '已排 崇左→凭祥 约9吨', color: 'gray' }],
  [{ from: 14, to: 18, text: '已排 南宁→崇左', color: 'gray' }],
]
const rate = car => Math.round(need.tons / car.capacity * 100)

// 底部三个能力页签切换右侧结果；三个页签说的都是同一条需求
export const modes = [
  {
    id: 'plan', name: '运输计划排车', icon: 'calendar', view: 'gantt',
    title: '调度方案', status: '推荐 桂F·8D326',
    metrics: [
      { label: '候选车辆', value: '3', unit: '辆', icon: 'truck' },
      { label: '预计里程', value: '约 70', unit: '公里', icon: 'route' },
      { label: '预计用时', value: '约 3', unit: '小时', icon: 'clock' },
      { label: '装载率', value: `约 ${rate(vehicles[0])}%`, unit: '', icon: 'trend', tone: 'green' },
    ],
    rows: [
      { ...vehicles[0], badge: '推荐', bars: [newTrip, ...existing[0]] },
      { ...vehicles[1], badge: '时段冲突', bars: existing[1] },
      { ...vehicles[2], badge: '车型偏大', bars: existing[2] },
    ],
  },
  {
    id: 'backhaul', name: '回程货源匹配', icon: 'swap', view: 'gantt',
    title: '回程方案', status: '已匹配回程货源',
    metrics: [
      { label: '卸货完成', value: '11:00', unit: '', icon: 'clock' },
      { label: '回程货源', value: '1', unit: '单', icon: 'route' },
      { label: '回程货量', value: '约 4', unit: '吨', icon: 'truck' },
      { label: '少空驶', value: '约 70', unit: '公里', icon: 'trend', tone: 'green' },
    ],
    rows: [
      { ...vehicles[0], badge: '推荐', bars: [{ ...newTrip, text: '去程 山圩→广迪', muted: true }, { from: 11.25, to: 13.25, text: '回程 崇左→扶绥', color: 'blue', back: true }, ...existing[0]] },
      { ...vehicles[1], badge: '时段冲突', bars: existing[1] },
      { ...vehicles[2], badge: '车型偏大', bars: existing[2] },
    ],
  },
  {
    id: 'load', name: '车辆装载优化', icon: 'layers', view: 'load',
    title: '装载方案', status: '推荐 4.2米平板',
    metrics: [
      { label: '需求货量', value: '约 5', unit: '吨', icon: 'truck' },
      { label: '候选车型', value: '3', unit: '种', icon: 'route' },
      { label: '推荐车型', value: '4.2', unit: '米平板', icon: 'clock' },
      { label: '装载率', value: `约 ${rate(vehicles[0])}%`, unit: '', icon: 'trend', tone: 'green' },
    ],
    rows: vehicles.map((car, index) => ({ ...car, load: need.tons, rate: rate(car), color: ['blue', 'gray', 'gray'][index], badge: index === 0 ? '推荐' : '' })),
  },
]

export const dispatchExperienceText = `根据这条用车需求和当天在途车辆，生成调度方案：匹配合适车辆，并考虑回程货源与装载率。\n${originalMessage}`
