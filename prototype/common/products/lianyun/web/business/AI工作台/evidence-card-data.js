import settlementSource from './assets/home-scenes/settlement-source.png'
import riskSource from './assets/home-scenes/risk-source.jpg'
/* 逐项转录用户 g-tms-2#284 的原始图片。金额以分计算；不提供虚构系统账或合同价。 */
export const evidenceData = {
  invoice: {
    title: '物流运输对账单（1月—3月）',
    carrier: '广西广林数字科技有限公司',
    shipper: '崇左广林迪芬新材料科技有限公司',
    sourceImage: settlementSource,
    columns: ['序号','装货日期','物流路线','车牌号','承运物品名称','规格尺寸(mm)','单位','数量','结算含税单价（元）','结算含税金额（元）','备注'],
    rows: [
      [1,'2026-01-09','崇左—贵港港南区','桂RD2168','胶合板','2470×1250×17.1','吨',34.08,75,2556,'陆运'],
      [2,'2026-01-14','鹿寨—清远','粤ADU4772','胶合板','2440×1220×8','趟',null,null,950,'陆运'],
      [3,'2026-01-14','崇左—贵港港南区','桂R84952','胶合板','2470×1250×17.1','吨',34.02,75,2551.5,'陆运'],
      [4,'2026-01-16','崇左—贵港港南区','浙J88560','胶合板','2470×1250×17.1','吨',34.1,75,2557.5,'陆运'],
      [5,'2026-01-23','平果市—中山市','桂AZ9719','胶合板','2745×1220×18','吨',37.46,195,7304.7,'陆运'],
      [6,'2026-01-31','成都—崇左','川G0N1D6','胶合板','2440×1220×18','趟',null,null,2100,'陆运'],
      [7,'2026-02-01','天津—崇左','京AcF0030','胶合板','2440×1220×18','趟',null,null,1600,'陆运'],
      [8,'2026-03-01','崇左—贵港','桂R59777','胶合板','2470×1250×17.1','吨',34.22,75,2566.5,'陆运'],
      [9,'2026-03-01','崇左—贵港','桂RC2939','胶合板','2470×1250×17.1','吨',34.24,75,2568,'陆运'],
      [10,'2026-03-05','崇左—山东临沂','桂NC0187','胶合板','2460×1240×16.8','柜',null,null,7100,'海运'],
      [11,'2026-03-05','崇左—山东临沂','桂ND6101','胶合板','2460×1240×16.8','柜',null,null,7100,'海运'],
      [12,'2026-03-07','平果市—佛山市','桂AAH312','胶合板','1220×2440×18','吨',36.02,190,6843.8,'陆运'],
      [13,'2026-03-10','平果市—佛山市','桂AAH312','胶合板','2440×1220×18','吨',34.38,195,6704.1,'陆运'],
      [14,'2026-03-13','崇左—贵港','桂R88164','胶合板','2470×1250×17.1','吨',34.04,75,2553,'陆运'],
      [15,'2026-03-17','崇左—山东临沂','桂ND7988','胶合板','2460×1240×16.8','柜',null,null,7800,'海运'],
      [16,'2026-03-17','崇左—山东临沂','桂NC7566','胶合板','2460×1240×16.8','柜',null,null,7800,'海运'],
      [17,'2026-03-17','崇左—贵港','桂RC6882','胶合板','2470×1250×17.1','吨',34.08,75,2556,'陆运'],
      [18,'2026-03-21','崇左—山东临沂','桂ND7988','胶合板','2460×1240×16.8','柜',null,null,8000,'海运'],
      [19,'2026-03-23','崇左—贵港','桂R09855','胶合板','2460×1240×17.1','吨',33.38,75,2503.5,'陆运'],
      [20,'2026-03-28','崇左—贵港','桂R52068','胶合板','2460×1240×17.1','吨',33.14,80,2651.2,'陆运'],
      [21,'2026-03-25','贵港—崇左','桂RA9368','胶合板','2470×1250×17.1','吨',33.96,95,3226.2,'陆运'],
      [22,'2026-03-27','贵港—崇左','桂RA9368','胶合板','2470×1250×17.1','吨',34.14,95,3243.3,'陆运'],
      [23,'2026-03-31','崇左—梧州','桂ABJ155','胶合板','1240×2460×17.1','吨',33.38,140,4673.2,'陆运'],
      [24,'2026-03-31','崇左—贵港','桂R26096','胶合板','1240×2460×17.1','吨',33.34,85,2833.9,'陆运']
    ],
    reference: { label:'崇左→贵港方向', referencePrice:75, referenceRowIds:[1,3,4,8,9,14,17,19], higherRowIds:[20,24], scopeRowIds:[1,3,4,8,9,14,17,19,20,24], comparisonRowIds:[12,13], contractPrice:null }
  },
  monitoring: {
    sourceImage:riskSource, capturedAt:'2026-12-11 11:46',
    mapPlates:['贵F06366F','贵F09339F','贵F01303D','贵F08531D'],
    visibleFleets:['上达车队','鑫渤达甲醇车队','鑫渤达电车队'],
    alarms:[
      {id:'lane',plate:'贵F00252D',driver:'胡国泰',time:'11:46:50',date:'2026-12-11',type:'车道偏离',region:'贵州省毕节市金沙县',locationText:'贵州省毕节市金沙县安洛苗族彝族乡…',sourceSlot:1},
      {id:'video-1',plate:'贵F01076D',driver:'杜世军',time:'11:46:42',date:'2026-12-11',type:'视频信号丢失报警',region:'贵州省毕节市大方县',locationText:'贵州省毕节市大方县归化街道新双大道71…',sourceSlot:2},
      {id:'video-2',plate:'贵F01787D',driver:'石吉松',time:'11:46:40',date:'2026-12-11',type:'视频信号丢失报警',region:'贵州省毕节市大方县',locationText:'贵州省毕节市大方县百纳彝族乡草坪…',sourceSlot:3},
      {id:'video-3',plate:'贵F05033D',driver:'雷贤启',time:'11:46:36',date:'2026-12-11',type:'视频信号丢失报警',region:'贵州省毕节市大方县',locationText:'贵州省毕节市大方县归化街道中共毕节市…',sourceSlot:4}
    ],
    statuses:[{id:'idle',plate:'贵F09158D',driver:'郑永祥',type:'怠速中',durationSeconds:3077,sourceSlot:'左侧车辆列表'}],
    groups:[
      {id:'driving',title:'优先关注驾驶风险',severity:'high',eventIds:['lane'],text:'贵F00252D · 胡国泰出现车道偏离报警，优先联系驾驶员核查当前驾驶状态。'},
      {id:'signal',title:'同区域视频异常归组',severity:'medium',eventIds:['video-1','video-2','video-3'],text:'大方县3辆车在6秒内出现视频信号丢失，优先排查通信与设备；仅凭截图不能确定故障原因。'},
      {id:'idling',title:'持续怠速单独关注',severity:'notice',eventIds:['idle'],text:'贵F09158D · 郑永祥怠速51分17秒，可结合装卸、等候及车辆状态排查原因。'}
    ]
  }
};

// 以分汇总金额；数量按原始单位保留，不混加吨、趟、柜。
export const invoice = evidenceData.invoice
export const monitoring = evidenceData.monitoring
export const rowById = new Map(invoice.rows.map(row => [row[0], row]))
export const totalCents = invoice.rows.reduce((sum, row) => sum + Math.round(row[9] * 100), 0)
export const reference = invoice.reference
export const variances = reference.higherRowIds.map(id => {
  const row = rowById.get(id)
  return { row, deltaRate: row[8] - reference.referencePrice, deltaCents: Math.round(row[7] * (row[8] - reference.referencePrice) * 100) }
})
export const deltaTotalCents = variances.reduce((sum, item) => sum + item.deltaCents, 0)
export const videoEvents = monitoring.alarms.filter(event => event.type === '视频信号丢失报警')
export const laneEvents = monitoring.alarms.filter(event => event.type === '车道偏离')
const timeSeconds = time => time.split(':').reduce((sum, value) => sum * 60 + Number(value), 0)
export const videoWindowSeconds = Math.max(...videoEvents.map(event => timeSeconds(event.time))) - Math.min(...videoEvents.map(event => timeSeconds(event.time)))
export const money = value => Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const duration = seconds => `${Math.floor(seconds / 60)}分${seconds % 60}秒`
export function experienceText(kind) {
  if (kind === 'settlement') return `帮我分析这份${invoice.title}，找出单价异常和需要关注的记录。只有客户账单，尚未提供合同价与系统账。\n${invoice.columns.join('｜')}\n${invoice.rows.map(row => row.map(value => value ?? '/').join('｜')).join('\n')}`
  return `结合${monitoring.capturedAt}的在途监控画面，找出需要优先关注的车辆，将相似报警归组，不直接判定故障原因。\n${monitoring.alarms.map(event => `${event.plate}｜${event.driver}｜${event.time}｜${event.type}｜${event.locationText}`).join('\n')}\n${monitoring.statuses.map(status => `${status.plate}｜${status.driver}｜${status.type}${duration(status.durationSeconds)}`).join('\n')}`
}
