const app = getApp()

Page({
  data: {
    year: 2024,
    month: 1,
    emptyDays: [],
    days: [],
    selectedDate: null,
    selectedDateText: '',
    dayRecords: []
  },

  onLoad() {
    const now = new Date()
    const todayKey = app.getTodayKey()
    this.setData({ year: now.getFullYear(), month: now.getMonth() + 1, selectedDate: todayKey })
    this.renderCalendar()
  },

  onShow() {
    this.renderCalendar()
  },

  renderCalendar() {
    const firstDay = new Date(this.data.year, this.data.month - 1, 1).getDay()
    const daysInMonth = new Date(this.data.year, this.data.month, 0).getDate()
    const today = new Date()
    const todayKey = app.getTodayKey()
    const records = app.globalData.records

    const emptyDays = []
    for (let i = 0; i < firstDay; i++) {
      emptyDays.push(i)
    }

    const days = []
    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${this.data.year}-${String(this.data.month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      days.push({
        day: d,
        date: dateKey,
        isToday: dateKey === todayKey,
        isSelected: dateKey === this.data.selectedDate,
        hasRecord: records[dateKey] && Object.keys(records[dateKey]).length > 0
      })
    }

    this.setData({ emptyDays, days })
    this.renderHistory()
  },

  prevMonth() {
    let { year, month } = this.data
    month--
    if (month < 1) {
      month = 12
      year--
    }
    this.setData({ year, month })
    this.renderCalendar()
  },

  nextMonth() {
    let { year, month } = this.data
    month++
    if (month > 12) {
      month = 1
      year++
    }
    this.setData({ year, month })
    this.renderCalendar()
  },

  selectDate(e) {
    const date = e.currentTarget.dataset.date
    this.setData({ selectedDate: date })
    this.renderCalendar()
  },

  renderHistory() {
    if (!this.data.selectedDate) return

    const [y, m, d] = this.data.selectedDate.split('-')
    this.setData({ selectedDateText: `${parseInt(m)}月${parseInt(d)}日 服药记录` })

    const records = app.globalData.records[this.data.selectedDate] || {}
    const meds = app.globalData.medicines
    const dayRecords = []

    meds.forEach(med => {
      med.times.forEach((time, idx) => {
        const key = `${med.id}_${idx}`
        const record = records[key]
        dayRecords.push({
          key,
          name: med.name,
          plannedTime: time,
          dosage: med.dosage,
          dosageUnit: med.dosageUnit,
          taken: !!record,
          actualTime: record?.actualTime || ''
        })
      })
    })

    dayRecords.sort((a, b) => a.plannedTime.localeCompare(b.plannedTime))
    this.setData({ dayRecords })
  }
})
