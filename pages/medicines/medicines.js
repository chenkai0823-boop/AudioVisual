const app = getApp()

const typeIcons = {
  pill: '💊',
  capsule: '💊',
  liquid: '🧴',
  injection: '💉'
}

Page({
  data: {
    medicines: [],
    showAddModal: false,
    showRefillModal: false,
    isEdit: false,
    editingId: null,
    dosageUnits: ['颗', '片', '粒', 'ml', '支', '袋'],
    dosageUnitIndex: 0,
    refillMedicine: null,
    refillAmount: 30,
    form: {
      name: '',
      type: 'pill',
      times: ['08:00'],
      dosage: 1,
      dosageUnit: '颗',
      currentStock: 30,
      warningStock: 5,
      note: ''
    }
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const meds = app.globalData.medicines.map(m => ({
      ...m,
      typeIcon: typeIcons[m.type]
    }))
    this.setData({ medicines: meds })
  },

  showAddModal() {
    this.setData({
      showAddModal: true,
      isEdit: false,
      editingId: null,
      form: {
        name: '',
        type: 'pill',
        times: ['08:00'],
        dosage: 1,
        dosageUnit: '颗',
        currentStock: 30,
        warningStock: 5,
        note: ''
      }
    })
  },

  hideAddModal() {
    this.setData({ showAddModal: false })
  },

  preventClose() { },

  editMedicine(e) {
    const id = e.currentTarget.dataset.id
    const med = app.globalData.medicines.find(m => m.id === id)
    if (!med) return

    const dosageUnitIndex = this.data.dosageUnits.indexOf(med.dosageUnit)
    this.setData({
      showAddModal: true,
      isEdit: true,
      editingId: id,
      dosageUnitIndex,
      form: { ...med }
    })
  },

  onNameInput(e) {
    this.setData({ 'form.name': e.detail.value })
  },

  selectType(e) {
    this.setData({ 'form.type': e.currentTarget.dataset.type })
  },

  addTime() {
    const times = [...this.data.form.times]
    times.push('12:00')
    this.setData({ 'form.times': times })
  },

  removeTime(e) {
    const idx = e.currentTarget.dataset.index
    const times = [...this.data.form.times.filter((_, i) => i !== idx)]
    this.setData({ 'form.times': times })
  },

  onTimeChange(e) {
    const idx = e.currentTarget.dataset.index
    const times = [...this.data.form.times]
    times[idx] = e.detail.value
    this.setData({ 'form.times': times })
  },

  onDosageInput(e) {
    this.setData({ 'form.dosage': parseInt(e.detail.value) || 1 })
  },

  onDosageUnitChange(e) {
    const index = parseInt(e.detail.value)
    this.setData({
      dosageUnitIndex: index, 'form.dosageUnit': this.data.dosageUnits[index] })
  },

  onStockInput(e) {
    this.setData({ 'form.currentStock': parseInt(e.detail.value) || 0 })
  },

  onWarningStockInput(e) {
    this.setData({ 'form.warningStock': parseInt(e.detail.value) || 5 })
  },

  onNoteInput(e) {
    this.setData({ 'form.note': e.detail.value })
  },

  saveMedicine() {
    if (!this.data.form.name.trim()) {
      wx.showToast({ title: '请输入药品名称', icon: 'none' })
      return
    }
    if (this.data.form.times.length === 0) {
      wx.showToast({ title: '请至少添加一个时间', icon: 'none' })
      return
    }

    const medicine = {
      id: this.data.editingId || app.generateId(),
      name: this.data.form.name.trim(),
      type: this.data.form.type,
      times: this.data.form.times,
      dosage: this.data.form.dosage,
      dosageUnit: this.data.form.dosageUnit,
      currentStock: this.data.form.currentStock,
      warningStock: this.data.form.warningStock,
      note: this.data.form.note,
      createdAt: this.data.isEdit ? (app.globalData.medicines.find(m => m.id === this.data.editingId)?.createdAt || Date.now()) : Date.now(),
      updatedAt: Date.now()
    }

    if (this.data.isEdit) {
      const idx = app.globalData.medicines.findIndex(m => m.id === this.data.editingId)
      if (idx >= 0) app.globalData.medicines[idx] = medicine
    } else {
      app.globalData.medicines.push(medicine)
    }

    app.saveData()
    this.hideAddModal()
    this.loadData()
    wx.showToast({ title: this.data.isEdit ? '保存成功' : '添加成功', icon: 'success' })
  },

  deleteMedicine(e) {
    const id = e.currentTarget.dataset.id
    const med = app.globalData.medicines.find(m => m.id === id)
    if (!med) return

    wx.showModal({
      title: '确认删除',
      content: `确定要删除\"${med.name}\"吗?`,
      confirmColor: '#ff4444',
      success: (res) => {
        if (res.confirm) {
          app.globalData.medicines = app.globalData.medicines.filter(m => m.id !== id)
          app.saveData()
          this.loadData()
          wx.showToast({ title: '已删除', icon: 'success' })
        }
      }
    })
  },

  showRefillModal(e) {
    const id = e.currentTarget.dataset.id
    const med = app.globalData.medicines.find(m => m.id === id)
    if (!med) return
    this.setData({ showRefillModal: true, refillMedicine: { ...med, typeIcon: typeIcons[med.type] }, refillAmount: 30 })
  },

  hideRefillModal() {
    this.setData({ showRefillModal: false })
  },

  onRefillAmountInput(e) {
    this.setData({ refillAmount: parseInt(e.detail.value) || 0 })
  },

  confirmRefill() {
    if (!this.data.refillMedicine || this.data.refillAmount <= 0) {
      wx.showToast({ title: '请输入正确的数量', icon: 'none' })
      return
    }

    const med = app.globalData.medicines.find(m => m.id === this.data.refillMedicine.id)
    if (med) {
      med.currentStock += this.data.refillAmount
      app.saveData()
      this.loadData()
      wx.showToast({ title: `已添加 ${this.data.refillAmount}${med.dosageUnit}`, icon: 'success' })
    }
    this.hideRefillModal()
  }
})
