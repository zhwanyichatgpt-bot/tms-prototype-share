// AI 风控首页演示卡数据：按用户提供的风控卡设计图（2026-12-11）转录，全部为原型示例数据，不代表真实监控统计。
// 左侧模拟至简管车「在途监控」界面，右侧为 AI 风险分析结果。

export const screen = {
  statusFilters: ['全部', '行驶', '停止', '离线', '告警'],
  fleets: [
    { name: '整体在途车辆', count: '135/182', percent: 74, color: '#3a65ff', total: true },
    { name: '上货车队', count: '17/22', percent: 77, color: '#16a34a' },
    { name: '贵港仓配车队', count: '14/20', percent: 70, color: '#8a6d1f' },
    { name: '盘锦运输车队', count: '32/57', percent: 56, color: '#f5b400' },
  ],
  vehicles: [
    { plate: '贵F01787D', driver: '王师', speed: '42.5km/h', time: '12-11 11:46:32' },
    { plate: '贵F05252D', driver: '刘强', speed: '47.0km/h', time: '12-11 11:46:07' },
    { plate: '贵F05033D', driver: '张平', speed: '48.6km/h', time: '12-11 11:45:56' },
  ],
  tools: ['地图工具', '常用工具', '告警规则', '设置', '数据视图'],
  // 地图标注位置为地图区域百分比坐标，与 AiRiskCard 内 SVG 道路示意对应
  mapMarkers: [
    { plate: '贵F08531D', x: 76, y: 24, angle: 20 },
    { plate: '贵F08386F', x: 60, y: 38, angle: -55 },
    { plate: '贵F01303D', x: 44, y: 52, angle: -40 },
    { plate: '贵F03339F', x: 20, y: 60, angle: -15 },
  ],
  mapClusters: [{ count: 2, x: 64, y: 22 }, { count: 2, x: 32, y: 50 }],
  alarmTabs: ['实时报警', '行车事件', '异常事件', '司机行为', '运输事件', '实时数据', '历史报警'],
  alarms: [
    { plate: '贵F05252D', time: '12-11 11:46:07', driver: '刘强', route: '崇左→贵港港南区', type: '疲劳驾驶', label: '连续驾驶超', value: '4 小时', group: 'driving' },
    { plate: '贵F01076D', time: '12-11 11:45:19', driver: '李明', route: '崇左→山东临沂', type: '超速', label: '当前车速', value: '98 km/h', extra: '(限速 80 km/h)', group: 'driving' },
    { plate: '贵F01787D', time: '12-11 11:44:52', driver: '王师', route: '平果→佛山', type: '异常停车', label: '停车时长超', value: '60 分钟', group: 'transport' },
  ],
}

export const metrics = [
  { id: 'fatigue', label: '疲劳驾驶', value: 3, tone: 'red', icon: 'alert' },
  { id: 'speeding', label: '超速驾驶', value: 5, tone: 'orange', icon: 'gauge' },
  { id: 'parking', label: '异常停车', value: 2, tone: 'blue', icon: 'parking' },
  { id: 'other', label: '其他风险', value: 8, tone: 'gray', icon: 'more' },
]

// 底部三个能力页签切换右侧结论与建议；首个页签对应设计图原样内容
export const modes = [
  {
    id: 'driving', name: '驾驶风险', icon: 'wheel', metric: 'fatigue',
    finding: '发现 3 条疲劳驾驶风险',
    vehicles: '贵F05252D、贵F08386F、贵F01076D',
    reason: '连续驾驶时长均超过 4 小时，存在安全隐患。',
    advice: ['立即核查相关车辆的驾驶员状态，确认是否需要休息调整。', '关注同线路车辆的连续驾驶时长，提前预警，避免类似风险。'],
  },
  {
    id: 'transport', name: '运输异常', icon: 'truck', metric: 'parking',
    finding: '发现 2 条异常停车风险',
    vehicles: '贵F01787D、贵F08531D',
    reason: '非计划停车点停车时长超过 60 分钟，可能影响到货时效。',
    advice: ['联系司机确认停车原因，判断是否需要调整到货时间。', '停车超时车辆同步收货方，提前告知预计到达时间。'],
  },
  {
    id: 'alarm', name: '报警分析', icon: 'siren', metric: null,
    finding: '近 24 小时共 18 条报警，已按风险归类',
    vehicles: '疲劳驾驶 3 条、超速驾驶 5 条、异常停车 2 条、其他 8 条',
    reason: '疲劳驾驶和超速属于高风险，建议优先处理。',
    advice: ['先处理疲劳驾驶和超速报警，逐车联系驾驶员。', '其他 8 条报警汇总后统一复核，排除设备误报。'],
  },
]

export function riskExperienceText() {
  return `结合近 24 小时的在途监控数据，找出需要优先关注的风险车辆，并给出处理建议。\n${screen.alarms.map(item => `${item.plate}｜${item.driver}｜${item.route}｜${item.time}｜${item.type}｜${item.label}${item.value}`).join('\n')}`
}
