const app = getApp()

const typeIcons = {
  pill: '💊',
  capsule: '💊',
  liquid: '🧴',
  injection: '💉'
}

Page({
  data: {
    weekday: '',
    date: '',
    todayList: [],
    takenCount: 0,
    totalCount: 0,
    completionRate: '0'
  },

  onLoad() {
    this.updateDateTime()
    this.loadData()
    setInterval(() => {
      this.updateDateTime()
      this.loadData()
    }, 60000)
  },

  onShow() {
    this.updateDateTime()
    this.loadData()
  },

  updateDateTime() {
    const now = new Date()
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    this.setData({
      weekday: weekdays[now.getDay()],
      date: `${now.getMonth() + 1}月${now.getDate()}日`
    })
  },

  loadData() {
    const medicines = app.globalData.medicines
    const records = app.globalData.records
    const todayKey = app.getTodayKey()
    const todayRecords = records[todayKey] || {}
    const now = new Date()
    const currentMinutes = now.getHours() * 60 + now.getMinutes()

    let takenCount = 0
    let totalCount = 0
    const list = []

    medicines.forEach(med => {
      med.times.forEach((time, idx) => {
        totalCount++
        const [hours, minutes] = time.split(':').map(Number)
        const timeMinutes = hours * 60 + minutes
        const key = `${med.id}_${idx}`

        const record = todayRecords[key]
        const isTaken = !!record
        const isOverdue = !isTaken && timeMinutes < currentMinutes

        if (isTaken) takenCount++

        list.push({
          key,
          id: med.id,
          name: med.name,
          type: med.type,
          typeIcon: typeIcons[med.type],
          plannedTime: time,
          dosage: med.dosage,
          dosageUnit: med.dosageUnit,
          taken: isTaken,
          actualTime: record?.actualTime || '',
          overdue: isOverdue
        })
      })
    })

    list.sort((a, b) => {
      if (a.taken !== b.taken) return a.taken ? 1 : -1
      return a.plannedTime.localeCompare(b.plannedTime)
    })

    const completionRate = totalCount > 0 ? Math.round(takenCount / totalCount * 100) : 0

    this.setData({
      todayList: list,
      takenCount,
      totalCount,
      completionRate
    })
  },

  onTake(e) {
    const item = e.currentTarget.dataset.item
    const now = new Date()
    const actualTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    const todayKey = app.getTodayKey()

    if (!app.globalData.records[todayKey]) {
      app.globalData.records[todayKey] = {}
    }

    app.globalData.records[todayKey][item.key] = {
      actualTime,
      dosage: item.dosage,
      dosageUnit: item.dosageUnit,
      status: 'taken'
    }

    const med = app.globalData.medicines.find(m => m.id === item.id)
    if (med) {
      med.currentStock = Math.max(0, med.currentStock - item.dosage)
    }

    app.saveData()
    wx.showToast({
      title: `已记录服用 ${item.dosage}${item.dosageUnit}`,
      icon: 'success',
      duration: 1500
    })
    this.loadData()
  },

  goToMedicines() {
    wx.switchTab({
      url: '/pages/medicines/medicines'
    })
  }
})
