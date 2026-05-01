App({
  globalData: {
    medicines: [],
    records: {}
  },

  onLaunch() {
    this.loadData()
  },

  loadData() {
    try {
      const medicines = wx.getStorageSync('medicines') || []
      const records = wx.getStorageSync('records') || {}
      this.globalData.medicines = medicines
      this.globalData.records = records
    } catch (e) {
      console.error('加载数据失败', e)
    }
  },

  saveData() {
    try {
      wx.setStorageSync('medicines', this.globalData.medicines)
      wx.setStorageSync('records', this.globalData.records)
    } catch (e) {
      console.error('保存数据失败', e)
    }
  },

  getTodayKey() {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  },

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
  }
})
