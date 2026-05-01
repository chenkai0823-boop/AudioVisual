const app = getApp()

const typeIcons = {
  pill: '💊',
  capsule: '💊',
  liquid: '🧴',
  injection: '💉'
}

Page({
  data: {
    streakDays: 0,
    weekRate: 0,
    weekData: [],
    lowStockList: []
  },

  onLoad() {
    this.renderStats()
  },

  onShow() {
    this.renderStats()
  },

  renderStats() {
    this.setData({
      streakDays: this.calculateStreak(),
      weekRate: this.calculateWeekRate(),
      weekData: this.getWeekData(),
      lowStockList: app.globalData.medicines
        .filter(m => m.currentStock <= m.warningStock)
        .map(m => ({ ...m, typeIcon: typeIcons[m.type] }))
    })
  },

  calculateStreak() {
    let streak = 0
    const now = new Date()
    const records = app.globalData.records

    for (let i = 0; i < 365; i++) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      const dayRecords = records[dateKey] || {}

      const expected = app.globalData.medicines.reduce((sum, m) => sum + m.times.length, 0)
      const taken = Object.keys(dayRecords).filter(k => dayRecords[k].status === 'taken').length

      if (expected > 0 && taken >= expected * 0.5) {
        streak++
      } else if (i > 0) {
        break
      }
    }
    return streak
  },

  calculateWeekRate() {
    let total = 0
    let takenCount = 0
    const now = new Date()
    const records = app.globalData.records

    for (let i = 0; i < 7; i++) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      const dayRecords = records[dateKey] || {}

      const expected = app.globalData.medicines.reduce((sum, m) => sum + m.times.length, 0)
      const taken = Object.keys(dayRecords).filter(k => dayRecords[k].status === 'taken').length

      total += expected
      takenCount += taken
    }
    return total > 0 ? Math.round(takenCount / total * 100) : 0
  },

  getWeekData() {
    const now = new Date()
    const records = app.globalData.records
    const data = []

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      const dayRecords = records[dateKey] || {}

      const expected = app.globalData.medicines.reduce((sum, m) => sum + m.times.length, 0)
      const taken = Object.keys(dayRecords).filter(k => dayRecords[k].status === 'taken').length
      const percent = expected > 0 ? Math.round(taken / expected * 100) : 0

      let label
      if (i === 0) {
        label = '今天'
      } else {
        label = `${date.getMonth() + 1}/${date.getDate()}`
      }

      data.push({ date: dateKey, label, percent })
    }
    return data
  }
})
