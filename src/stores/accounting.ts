import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Category, Record, MonthlyStats } from '@/types'

export const useAccountingStore = defineStore('accounting', () => {
  const categories = ref<Category[]>([
    { id: '1', name: '餐饮', icon: '🍔', type: 'expense', color: '#FF6B6B' },
    { id: '2', name: '交通', icon: '🚗', type: 'expense', color: '#4ECDC4' },
    { id: '3', name: '购物', icon: '🛍️', type: 'expense', color: '#45B7D1' },
    { id: '4', name: '娱乐', icon: '🎮', type: 'expense', color: '#96CEB4' },
    { id: '5', name: '医疗', icon: '💊', type: 'expense', color: '#FFEAA7' },
    { id: '6', name: '教育', icon: '📚', type: 'expense', color: '#DDA0DD' },
    { id: '7', name: '工资', icon: '💼', type: 'income', color: '#2ECC71' },
    { id: '8', name: '奖金', icon: '🎁', type: 'income', color: '#3498DB' },
    { id: '9', name: '投资', icon: '📈', type: 'income', color: '#9B59B6' },
    { id: '10', name: '其他', icon: '💰', type: 'income', color: '#F39C12' }
  ])

  const records = ref<Record[]>([
    { id: '1', amount: 35, category: categories.value[0], type: 'expense', note: '午餐', date: '2024-01-15', time: '12:30' },
    { id: '2', amount: 20000, category: categories.value[6], type: 'income', note: '月薪', date: '2024-01-10', time: '09:00' },
    { id: '3', amount: 150, category: categories.value[2], type: 'expense', note: '日用品', date: '2024-01-14', time: '15:45' },
    { id: '4', amount: 80, category: categories.value[1], type: 'expense', note: '加油', date: '2024-01-13', time: '18:20' },
    { id: '5', amount: 5000, category: categories.value[8], type: 'income', note: '股票收益', date: '2024-01-12', time: '10:30' }
  ])

  const addRecord = (record: Omit<Record, 'id'>) => {
    const newRecord: Record = {
      ...record,
      id: Date.now().toString()
    }
    records.value.unshift(newRecord)
    saveToStorage()
  }

  const deleteRecord = (id: string) => {
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) {
      records.value.splice(index, 1)
      saveToStorage()
    }
  }

  const addCategory = (category: Omit<Category, 'id'>) => {
    const newCategory: Category = {
      ...category,
      id: Date.now().toString()
    }
    categories.value.push(newCategory)
    saveToStorage()
  }

  const deleteCategory = (id: string) => {
    const index = categories.value.findIndex(c => c.id === id)
    if (index !== -1) {
      categories.value.splice(index, 1)
      records.value = records.value.filter(r => r.category.id !== id)
      saveToStorage()
    }
  }

  const expenseCategories = computed(() => categories.value.filter(c => c.type === 'expense'))
  const incomeCategories = computed(() => categories.value.filter(c => c.type === 'income'))

  const todayRecords = computed(() => {
    const today = new Date().toISOString().split('T')[0]
    return records.value.filter(r => r.date === today)
  })

  const monthlyStats = computed((): MonthlyStats => {
    const now = new Date()
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    
    const monthRecords = records.value.filter(r => r.date.startsWith(month))
    
    const stats: MonthlyStats = {
      month,
      totalExpense: 0,
      totalIncome: 0,
      expenseByCategory: {},
      incomeByCategory: {}
    }

    monthRecords.forEach(record => {
      if (record.type === 'expense') {
        stats.totalExpense += record.amount
        stats.expenseByCategory[record.category.name] = (stats.expenseByCategory[record.category.name] || 0) + record.amount
      } else {
        stats.totalIncome += record.amount
        stats.incomeByCategory[record.category.name] = (stats.incomeByCategory[record.category.name] || 0) + record.amount
      }
    })

    return stats
  })

  const loadFromStorage = () => {
    try {
      const stored = uni.getStorageSync('accounting_data')
      if (stored) {
        const data = JSON.parse(stored)
        if (data.categories) categories.value = data.categories
        if (data.records) records.value = data.records
      }
    } catch (e) {
      console.error('Failed to load data', e)
    }
  }

  const saveToStorage = () => {
    try {
      uni.setStorageSync('accounting_data', JSON.stringify({
        categories: categories.value,
        records: records.value
      }))
    } catch (e) {
      console.error('Failed to save data', e)
    }
  }

  loadFromStorage()

  return {
    categories,
    records,
    expenseCategories,
    incomeCategories,
    todayRecords,
    monthlyStats,
    addRecord,
    deleteRecord,
    addCategory,
    deleteCategory,
    saveToStorage
  }
})