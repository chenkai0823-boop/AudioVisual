<template>
  <view class="container">
    <view class="custom-nav">
      <view class="nav-title">记账</view>
    </view>
    
    <uni-card class="header-card" :is-shadow="false">
      <view class="month-title">{{ currentMonth }}月收支</view>
      <view class="balance-row">
        <view class="balance-item">
          <view class="balance-label">支出</view>
          <view class="balance-value expense">-¥{{ formatNumber(stats.totalExpense) }}</view>
        </view>
        <view class="balance-divider"></view>
        <view class="balance-item">
          <view class="balance-label">收入</view>
          <view class="balance-value income">+¥{{ formatNumber(stats.totalIncome) }}</view>
        </view>
      </view>
    </uni-card>

    <uni-card class="record-form" :is-shadow="false">
      <view class="form-title">记一笔</view>
      <view class="type-tabs">
        <view :class="['type-tab', { active: recordType === 'expense' }]" @click="recordType = 'expense'">支出</view>
        <view :class="['type-tab', { active: recordType === 'income' }]" @click="recordType = 'income'">收入</view>
      </view>
      
      <view class="amount-input-wrap">
        <text class="amount-symbol">¥</text>
        <uni-input class="amount-input" type="digit" placeholder="0.00" v-model="amount" @input="onAmountInput" />
      </view>

      <view class="category-grid">
        <view v-for="cat in currentCategories" :key="cat.id" :class="['category-item', { active: selectedCategory?.id === cat.id }]" @click="selectedCategory = cat">
          <view class="category-icon">{{ cat.icon }}</view>
          <view class="category-name">{{ cat.name }}</view>
        </view>
      </view>

      <view class="note-input-wrap">
        <uni-input class="note-input" placeholder="添加备注..." v-model="note" />
      </view>

      <uni-button class="submit-btn" type="primary" :disabled="!canSubmit" @click="submitRecord">保存</uni-button>
    </uni-card>

    <view class="recent-section">
      <view class="section-title">最近记录</view>
      <uni-list v-if="records.length > 0" class="record-list">
        <uni-list-item 
          v-for="record in records.slice(0, 10)" 
          :key="record.id" 
          class="record-item"
          @longpress="deleteRecordItem(record.id)"
        >
          <view class="record-icon" :style="{ backgroundColor: record.category.color + '20' }">{{ record.category.icon }}</view>
          <view class="record-info">
            <view class="record-category">{{ record.category.name }}</view>
            <view class="record-time">{{ record.date }} {{ record.time }}</view>
          </view>
          <view :class="['record-amount', record.type]">{{ record.type === 'expense' ? '-' : '+' }}¥{{ formatNumber(record.amount) }}</view>
        </uni-list-item>
      </uni-list>
      <view v-else class="empty-state">
        <text class="empty-icon">📝</text>
        <text class="empty-text">暂无记录</text>
      </view>
    </view>
    <CustomTabBar :current="0" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAccountingStore } from '@/stores/accounting'
import CustomTabBar from '@/components/CustomTabBar/CustomTabBar.vue'
import type { Category } from '@/types'

const store = useAccountingStore()

const recordType = ref<'expense' | 'income'>('expense')
const amount = ref('')
const selectedCategory = ref<Category | null>(null)
const note = ref('')

const currentMonth = computed(() => new Date().getMonth() + 1)
const stats = computed(() => store.monthlyStats)
const records = computed(() => store.records)

const currentCategories = computed(() => recordType.value === 'expense' ? store.expenseCategories : store.incomeCategories)

const canSubmit = computed(() => parseFloat(amount.value) > 0 && selectedCategory.value)

const formatNumber = (num: number) => {
  return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const onAmountInput = () => {
  const val = amount.value
  const parts = val.split('.')
  if (parts.length > 2) {
    amount.value = parts[0] + '.' + parts[1]
  }
  if (parts[1] && parts[1].length > 2) {
    amount.value = parts[0] + '.' + parts[1].slice(0, 2)
  }
}

const submitRecord = () => {
  if (!canSubmit.value) return
  
  const now = new Date()
  store.addRecord({
    amount: parseFloat(amount.value),
    category: selectedCategory.value!,
    type: recordType.value,
    note: note.value,
    date: now.toISOString().split('T')[0],
    time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  })
  
  amount.value = ''
  note.value = ''
  selectedCategory.value = null
  
  uni.showToast({ title: '保存成功', icon: 'success' })
}

const deleteRecordItem = (id: string) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这条记录吗？',
    success: (res) => {
      if (res.confirm) {
        store.deleteRecord(id)
        uni.showToast({ title: '删除成功', icon: 'success' })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.header-card {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%) !important;
  color: #ffffff;
  border-radius: 16rpx;
  
  .month-title {
    font-size: 28rpx;
    opacity: 0.9;
    margin-bottom: 20rpx;
  }
  
  .balance-row {
    display: flex;
    justify-content: space-around;
    align-items: center;
  }
  
  .balance-item {
    text-align: center;
  }
  
  .balance-label {
    font-size: 24rpx;
    opacity: 0.8;
    margin-bottom: 8rpx;
  }
  
  .balance-value {
    font-size: 44rpx;
    font-weight: 600;
    
    &.expense { color: #ffebee; }
    &.income { color: #e8f5e9; }
  }
  
  .balance-divider {
    width: 2rpx;
    height: 60rpx;
    background: rgba(255, 255, 255, 0.3);
  }
}

.record-form {
  .form-title {
    font-size: 32rpx;
    font-weight: 600;
    margin-bottom: 24rpx;
  }
  
  .type-tabs {
    display: flex;
    background: #f5f5f5;
    border-radius: 40rpx;
    padding: 8rpx;
    margin-bottom: 32rpx;
    
    .type-tab {
      flex: 1;
      text-align: center;
      padding: 16rpx;
      font-size: 28rpx;
      border-radius: 32rpx;
      transition: all 0.3s;
      
      &.active {
        background: #4CAF50;
        color: #ffffff;
      }
    }
  }
  
  .amount-input-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 32rpx;
    
    .amount-symbol {
      font-size: 48rpx;
      color: #4CAF50;
      font-weight: 600;
    }
    
    .amount-input {
      width: 300rpx;
      font-size: 56rpx;
      font-weight: 600;
      text-align: left;
      color: #333;
    }
  }
  
  .category-grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    margin-bottom: 32rpx;
    
    .category-item {
      width: calc(25% - 16rpx);
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20rpx 0;
      border-radius: 16rpx;
      transition: all 0.3s;
      
      &.active {
        background: #e8f5e9;
        .category-icon { transform: scale(1.1); }
      }
      
      .category-icon {
        font-size: 48rpx;
        margin-bottom: 8rpx;
        transition: transform 0.3s;
      }
      
      .category-name {
        font-size: 24rpx;
        color: #666;
      }
    }
  }
  
  .note-input-wrap {
    margin-bottom: 32rpx;
    
    .note-input {
      width: 100%;
      padding: 20rpx;
      background: #f5f5f5;
      border-radius: 12rpx;
      font-size: 28rpx;
      box-sizing: border-box;
    }
  }
  
  .submit-btn {
    width: 100%;
    padding: 28rpx;
    font-size: 32rpx;
  }
}

.recent-section {
  .section-title {
    font-size: 30rpx;
    font-weight: 600;
    margin: 24rpx 0;
  }
  
  .record-list {
    .record-item {
      display: flex;
      align-items: center;
      padding: 24rpx;
      
      .record-icon {
        width: 80rpx;
        height: 80rpx;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 40rpx;
        margin-right: 20rpx;
      }
      
      .record-info {
        flex: 1;
        
        .record-category {
          font-size: 30rpx;
          font-weight: 500;
          margin-bottom: 8rpx;
        }
        
        .record-time {
          font-size: 24rpx;
          color: #999;
        }
      }
      
      .record-amount {
        font-size: 32rpx;
        font-weight: 600;
        
        &.expense { color: #f44336; }
        &.income { color: #4CAF50; }
      }
    }
  }
  
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 80rpx 0;
    
    .empty-icon {
      font-size: 80rpx;
      margin-bottom: 20rpx;
    }
    
    .empty-text {
      font-size: 28rpx;
      color: #999;
    }
  }
}
</style>