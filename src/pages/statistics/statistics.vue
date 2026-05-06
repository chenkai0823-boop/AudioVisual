<template>
  <view class="container">
    <view class="custom-nav">
      <view class="nav-title">统计</view>
    </view>
    
    <uni-card class="summary-card" :is-shadow="false">
      <view class="summary-header">
        <text class="summary-title">{{ currentYear }}年{{ currentMonth }}月</text>
        <uni-dateformat :date="currentDate" format="yyyy年MM月">
          <text class="summary-btn">选择月份</text>
        </uni-dateformat>
        <picker mode="date" :value="currentDate" @change="onDateChange">
          <text class="summary-btn">选择月份</text>
        </picker>
      </view>
      
      <view class="summary-stats">
        <view class="summary-item">
          <view class="summary-value expense">¥{{ formatNumber(stats.totalExpense) }}</view>
          <view class="summary-label">总支出</view>
        </view>
        <view class="summary-item">
          <view class="summary-value income">¥{{ formatNumber(stats.totalIncome) }}</view>
          <view class="summary-label">总收入</view>
        </view>
        <view class="summary-item">
          <view :class="['summary-value', balance >= 0 ? 'income' : 'expense']">
            {{ balance >= 0 ? '+' : '' }}¥{{ formatNumber(balance) }}
          </view>
          <view class="summary-label">结余</view>
        </view>
      </view>
    </uni-card>

    <uni-card class="chart-card" :is-shadow="false">
      <view class="chart-title">支出分类</view>
      <view v-if="expenseCategories.length > 0" class="chart-content">
        <view 
          v-for="(amount, name) in stats.expenseByCategory" 
          :key="name"
          class="chart-item"
        >
          <view class="chart-label">
            <text class="chart-name">{{ name }}</text>
            <text class="chart-amount">¥{{ formatNumber(amount) }}</text>
          </view>
          <view class="chart-bar-wrap">
            <view 
              class="chart-bar"
              :style="{ 
                width: getPercentage(amount, stats.totalExpense) + '%',
                backgroundColor: getCategoryColor(name)
              }"
            ></view>
          </view>
          <view class="chart-percent">{{ getPercentage(amount, stats.totalExpense).toFixed(1) }}%</view>
        </view>
      </view>
      <view v-else class="empty-chart">
        <text class="empty-text">暂无支出记录</text>
      </view>
    </uni-card>

    <uni-card class="chart-card" :is-shadow="false">
      <view class="chart-title">收入分类</view>
      <view v-if="incomeCategories.length > 0" class="chart-content">
        <view 
          v-for="(amount, name) in stats.incomeByCategory" 
          :key="name"
          class="chart-item"
        >
          <view class="chart-label">
            <text class="chart-name">{{ name }}</text>
            <text class="chart-amount">¥{{ formatNumber(amount) }}</text>
          </view>
          <view class="chart-bar-wrap">
            <view 
              class="chart-bar"
              :style="{ 
                width: getPercentage(amount, stats.totalIncome) + '%',
                backgroundColor: getCategoryColor(name)
              }"
            ></view>
          </view>
          <view class="chart-percent">{{ getPercentage(amount, stats.totalIncome).toFixed(1) }}%</view>
        </view>
      </view>
      <view v-else class="empty-chart">
        <text class="empty-text">暂无收入记录</text>
      </view>
    </uni-card>

    <uni-card class="trend-card" :is-shadow="false">
      <view class="trend-title">收支趋势</view>
      <view class="trend-content">
        <view 
          v-for="(item, index) in trendData" 
          :key="index"
          class="trend-item"
        >
          <view class="trend-label">{{ item.month }}月</view>
          <view class="trend-bars">
            <view 
              class="trend-bar expense"
              :style="{ height: getPercentage(item.expense, maxAmount) + '%' }"
              :title="'支出: ¥' + item.expense"
            ></view>
            <view 
              class="trend-bar income"
              :style="{ height: getPercentage(item.income, maxAmount) + '%' }"
              :title="'收入: ¥' + item.income"
            ></view>
          </view>
          <view class="trend-values">
            <text class="trend-expense">-¥{{ formatNumber(item.expense) }}</text>
            <text class="trend-income">+¥{{ formatNumber(item.income) }}</text>
          </view>
        </view>
      </view>
      <view class="trend-legend">
        <view class="legend-item">
          <view class="legend-dot expense"></view>
          <text>支出</text>
        </view>
        <view class="legend-item">
          <view class="legend-dot income"></view>
          <text>收入</text>
        </view>
      </view>
    </uni-card>
    
    <CustomTabBar :current="1" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAccountingStore } from '@/stores/accounting'
import CustomTabBar from '@/components/CustomTabBar/CustomTabBar.vue'

const store = useAccountingStore()

const now = new Date()
const currentDate = ref(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)

const currentYear = computed(() => parseInt(currentDate.value.split('-')[0]))
const currentMonth = computed(() => parseInt(currentDate.value.split('-')[1]))

const stats = computed(() => {
  const month = currentDate.value
  const monthRecords = store.records.filter(r => r.date.startsWith(month))
  
  const result = {
    totalExpense: 0,
    totalIncome: 0,
    expenseByCategory: {} as Record<string, number>,
    incomeByCategory: {} as Record<string, number>
  }

  monthRecords.forEach(record => {
    if (record.type === 'expense') {
      result.totalExpense += record.amount
      result.expenseByCategory[record.category.name] = 
        (result.expenseByCategory[record.category.name] || 0) + record.amount
    } else {
      result.totalIncome += record.amount
      result.incomeByCategory[record.category.name] = 
        (result.incomeByCategory[record.category.name] || 0) + record.amount
    }
  })

  return result
})

const balance = computed(() => stats.value.totalIncome - stats.value.totalExpense)

const expenseCategories = computed(() => Object.keys(stats.value.expenseByCategory))
const incomeCategories = computed(() => Object.keys(stats.value.incomeByCategory))

const trendData = computed(() => {
  const data = []
  const year = currentYear.value
  
  for (let i = 5; i >= 0; i--) {
    const month = (currentMonth.value - 1 - i + 12) % 12 + 1
    const monthStr = `${year}-${String(month).padStart(2, '0')}`
    
    const monthRecords = store.records.filter(r => r.date.startsWith(monthStr))
    
    let expense = 0
    let income = 0
    monthRecords.forEach(r => {
      if (r.type === 'expense') expense += r.amount
      else income += r.amount
    })
    
    data.push({ month, expense, income })
  }
  
  return data
})

const maxAmount = computed(() => {
  let max = 0
  trendData.value.forEach(item => {
    max = Math.max(max, item.expense, item.income)
  })
  return max || 1
})

const formatNumber = (num: number) => {
  return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const getPercentage = (value: number, total: number) => {
  if (total === 0) return 0
  return (value / total) * 100
}

const getCategoryColor = (name: string) => {
  const category = store.categories.find(c => c.name === name)
  return category?.color || '#4CAF50'
}

const onDateChange = (e: any) => {
  currentDate.value = e.detail.value.substring(0, 7)
}
</script>

<style lang="scss" scoped>
.summary-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  
  .summary-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32rpx;
    
    .summary-title {
      font-size: 32rpx;
      font-weight: 600;
    }
    
    .summary-btn {
      font-size: 26rpx;
      padding: 12rpx 24rpx;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 24rpx;
    }
  }
  
  .summary-stats {
    display: flex;
    justify-content: space-around;
    
    .summary-item {
      text-align: center;
      
      .summary-value {
        font-size: 40rpx;
        font-weight: 600;
        margin-bottom: 8rpx;
        
        &.expense {
          color: #ffebee;
        }
        
        &.income {
          color: #e8f5e9;
        }
      }
      
      .summary-label {
        font-size: 24rpx;
        opacity: 0.8;
      }
    }
  }
}

.chart-card {
  .chart-title {
    font-size: 30rpx;
    font-weight: 600;
    margin-bottom: 24rpx;
  }
  
  .chart-content {
    .chart-item {
      margin-bottom: 24rpx;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .chart-label {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8rpx;
        
        .chart-name {
          font-size: 28rpx;
        }
        
        .chart-amount {
          font-size: 28rpx;
          font-weight: 500;
        }
      }
      
      .chart-bar-wrap {
        height: 24rpx;
        background: #f0f0f0;
        border-radius: 12rpx;
        overflow: hidden;
        margin-bottom: 8rpx;
      }
      
      .chart-bar {
        height: 100%;
        border-radius: 12rpx;
        transition: width 0.3s ease;
      }
      
      .chart-percent {
        font-size: 24rpx;
        color: #999;
        text-align: right;
      }
    }
  }
  
  .empty-chart {
    padding: 40rpx;
    text-align: center;
    
    .empty-text {
      font-size: 28rpx;
      color: #999;
    }
  }
}

.trend-card {
  .trend-title {
    font-size: 30rpx;
    font-weight: 600;
    margin-bottom: 24rpx;
  }
  
  .trend-content {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    height: 300rpx;
    padding-bottom: 80rpx;
    
    .trend-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex: 1;
      
      .trend-label {
        font-size: 22rpx;
        color: #999;
        margin-bottom: 12rpx;
      }
      
      .trend-bars {
        display: flex;
        gap: 8rpx;
        height: 200rpx;
        align-items: flex-end;
        
        .trend-bar {
          width: 24rpx;
          border-radius: 4rpx 4rpx 0 0;
          transition: height 0.3s ease;
          
          &.expense {
            background: #f44336;
          }
          
          &.income {
            background: #4CAF50;
          }
        }
      }
      
      .trend-values {
        position: absolute;
        bottom: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        
        .trend-expense,
        .trend-income {
          font-size: 18rpx;
          white-space: nowrap;
        }
        
        .trend-expense {
          color: #f44336;
        }
        
        .trend-income {
          color: #4CAF50;
        }
      }
    }
  }
  
  .trend-legend {
    display: flex;
    justify-content: center;
    gap: 40rpx;
    margin-top: 24rpx;
    
    .legend-item {
      display: flex;
      align-items: center;
      gap: 8rpx;
      font-size: 24rpx;
      color: #666;
      
      .legend-dot {
        width: 16rpx;
        height: 16rpx;
        border-radius: 50%;
        
        &.expense {
          background: #f44336;
        }
        
        &.income {
          background: #4CAF50;
        }
      }
    }
  }
}
</style>