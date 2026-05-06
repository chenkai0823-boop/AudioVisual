<template>
  <view class="custom-tab-bar">
    <view 
      v-for="(item, index) in tabList" 
      :key="index"
      :class="['tab-item', { active: currentIndex === index }]"
      @click="switchTab(index)"
    >
      <view class="tab-icon">{{ item.icon }}</view>
      <text class="tab-text">{{ item.text }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const props = defineProps<{
  current: number
}>()

const emit = defineEmits<{
  (e: 'change', index: number): void
}>()

const tabList = [
  { pagePath: '/pages/index/index', text: '记账', icon: '📝' },
  { pagePath: '/pages/statistics/statistics', text: '统计', icon: '📊' },
  { pagePath: '/pages/category/category', text: '分类', icon: '📁' }
]

const currentIndex = ref(props.current)

const switchTab = (index: number) => {
  if (currentIndex.value === index) return
  currentIndex.value = index
  emit('change', index)
  uni.switchTab({
    url: tabList[index].pagePath
  })
}

onMounted(() => {
  currentIndex.value = props.current
})
</script>

<style lang="scss" scoped>
.custom-tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 110rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-around;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.06);
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 999;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12rpx 0;
  transition: all 0.3s;
  
  &.active {
    .tab-icon {
      transform: scale(1.1);
    }
    
    .tab-text {
      color: #4CAF50;
    }
  }
  
  .tab-icon {
    font-size: 44rpx;
    margin-bottom: 8rpx;
    transition: transform 0.3s;
  }
  
  .tab-text {
    font-size: 24rpx;
    color: #999999;
    transition: color 0.3s;
  }
}
</style>