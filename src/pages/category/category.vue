<template>
  <view class="container">
    <view class="custom-nav">
      <view class="nav-title">分类管理</view>
    </view>
    <view class="tabs">
      <view 
        :class="['tab', { active: activeTab === 'expense' }]" 
        @click="activeTab = 'expense'"
      >
        支出分类
      </view>
      <view 
        :class="['tab', { active: activeTab === 'income' }]" 
        @click="activeTab = 'income'"
      >
        收入分类
      </view>
    </view>

    <view class="category-list">
      <view 
        v-for="category in currentCategories" 
        :key="category.id"
        class="category-card card"
        @longpress="showDeleteModal(category)"
      >
        <view class="category-icon-wrap" :style="{ backgroundColor: category.color + '20' }">
          <text class="category-icon">{{ category.icon }}</text>
        </view>
        <view class="category-info">
          <text class="category-name">{{ category.name }}</text>
          <text class="category-count">{{ getCategoryCount(category.id) }} 笔记录</text>
        </view>
        <view class="category-arrow">›</view>
      </view>
    </view>

    <view class="add-btn-area">
      <button class="add-btn btn-primary" @click="showAddModal">
        + 添加分类
      </button>
    </view>

    <view v-if="showDelete" class="modal-mask" @click="showDelete = false">
      <view class="modal-content" @click.stop>
        <view class="modal-title">删除分类</view>
        <view class="modal-desc">删除后，该分类下的所有记录也会被删除，确定要删除吗？</view>
        <view class="modal-actions">
          <button class="modal-btn cancel" @click="showDelete = false">取消</button>
          <button class="modal-btn confirm" @click="confirmDelete">删除</button>
        </view>
      </view>
    </view>

    <view v-if="showAdd" class="modal-mask" @click="showAdd = false">
      <view class="modal-content add-modal" @click.stop>
        <view class="modal-title">添加{{ activeTab === 'expense' ? '支出' : '收入' }}分类</view>
        
        <view class="form-group">
          <text class="form-label">分类名称</text>
          <input class="form-input" v-model="newCategory.name" placeholder="请输入分类名称" />
        </view>
        
        <view class="form-group">
          <text class="form-label">选择图标</text>
          <view class="icon-selector">
            <view 
              v-for="icon in icons" 
              :key="icon"
              :class="['icon-item', { active: newCategory.icon === icon }]"
              @click="newCategory.icon = icon"
            >
              {{ icon }}
            </view>
          </view>
        </view>
        
        <view class="form-group">
          <text class="form-label">选择颜色</text>
          <view class="color-selector">
            <view 
              v-for="color in colors" 
              :key="color"
              :class="['color-item', { active: newCategory.color === color }]"
              :style="{ backgroundColor: color }"
              @click="newCategory.color = color"
            ></view>
          </view>
        </view>
        
        <view class="modal-actions">
          <button class="modal-btn cancel" @click="showAdd = false">取消</button>
          <button 
            class="modal-btn confirm" 
            :disabled="!newCategory.name"
            @click="confirmAdd"
          >
            添加
          </button>
        </view>
      </view>
    </view>
    <CustomTabBar :current="2" />
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useAccountingStore } from '@/stores/accounting'
import type { Category } from '@/types'
import CustomTabBar from '@/components/CustomTabBar/CustomTabBar.vue'

const store = useAccountingStore()

const activeTab = ref<'expense' | 'income'>('expense')
const showDelete = ref(false)
const showAdd = ref(false)
const deleteCategory = ref<Category | null>(null)

const newCategory = reactive({
  name: '',
  icon: '💰',
  color: '#4CAF50'
})

const icons = ['🍔', '🚗', '🛍️', '🎮', '💊', '📚', '🏠', '💼', '🎁', '📈', '💰', '🎵', '🏥', '✈️', '🍎', '💡']
const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9', '#F8B500', '#00CED1']

const currentCategories = computed(() => 
  activeTab.value === 'expense' ? store.expenseCategories : store.incomeCategories
)

const getCategoryCount = (categoryId: string) => {
  return store.records.filter(r => r.category.id === categoryId).length
}

const showDeleteModal = (category: Category) => {
  deleteCategory.value = category
  showDelete.value = true
}

const confirmDelete = () => {
  if (deleteCategory.value) {
    store.deleteCategory(deleteCategory.value.id)
    showDelete.value = false
    uni.showToast({ title: '删除成功', icon: 'success' })
  }
}

const confirmAdd = () => {
  if (!newCategory.name.trim()) return
  
  store.addCategory({
    name: newCategory.name,
    icon: newCategory.icon,
    type: activeTab.value,
    color: newCategory.color
  })
  
  newCategory.name = ''
  newCategory.icon = '💰'
  newCategory.color = '#4CAF50'
  showAdd.value = false
  
  uni.showToast({ title: '添加成功', icon: 'success' })
}
</script>

<style lang="scss" scoped>
.tabs {
  display: flex;
  background: #ffffff;
  padding: 16rpx;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  
  .tab {
    flex: 1;
    text-align: center;
    padding: 20rpx;
    font-size: 28rpx;
    border-radius: 12rpx;
    transition: all 0.3s;
    
    &.active {
      background: #4CAF50;
      color: #ffffff;
    }
  }
}

.category-list {
  .category-card {
    display: flex;
    align-items: center;
    padding: 24rpx;
    
    .category-icon-wrap {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 20rpx;
    }
    
    .category-icon {
      font-size: 40rpx;
    }
    
    .category-info {
      flex: 1;
      
      .category-name {
        font-size: 30rpx;
        font-weight: 500;
        margin-bottom: 8rpx;
        display: block;
      }
      
      .category-count {
        font-size: 24rpx;
        color: #999;
      }
    }
    
    .category-arrow {
      font-size: 40rpx;
      color: #ccc;
    }
  }
}

.add-btn-area {
  padding: 40rpx 20rpx;
  
  .add-btn {
    width: 100%;
    padding: 28rpx;
    font-size: 32rpx;
  }
}

.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 600rpx;
  background: #ffffff;
  border-radius: 24rpx;
  padding: 40rpx;
  
  .modal-title {
    font-size: 34rpx;
    font-weight: 600;
    text-align: center;
    margin-bottom: 20rpx;
  }
  
  .modal-desc {
    font-size: 28rpx;
    color: #666;
    text-align: center;
    margin-bottom: 40rpx;
    line-height: 1.6;
  }
  
  .modal-actions {
    display: flex;
    gap: 24rpx;
    
    .modal-btn {
      flex: 1;
      padding: 24rpx;
      border-radius: 12rpx;
      font-size: 28rpx;
      border: none;
      
      &.cancel {
        background: #f5f5f5;
        color: #666;
      }
      
      &.confirm {
        background: #f44336;
        color: #ffffff;
        
        &[disabled] {
          opacity: 0.5;
        }
      }
    }
  }
}

.add-modal {
  width: 650rpx;
  max-height: 80vh;
  overflow-y: auto;
  
  .form-group {
    margin-bottom: 32rpx;
    
    .form-label {
      font-size: 28rpx;
      font-weight: 500;
      margin-bottom: 16rpx;
      display: block;
    }
    
    .form-input {
      width: 100%;
      padding: 20rpx;
      background: #f5f5f5;
      border-radius: 12rpx;
      font-size: 28rpx;
      box-sizing: border-box;
    }
    
    .icon-selector {
      display: flex;
      flex-wrap: wrap;
      gap: 16rpx;
      
      .icon-item {
        width: 80rpx;
        height: 80rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 40rpx;
        background: #f5f5f5;
        border-radius: 12rpx;
        transition: all 0.3s;
        
        &.active {
          background: #e8f5e9;
          transform: scale(1.1);
        }
      }
    }
    
    .color-selector {
      display: flex;
      flex-wrap: wrap;
      gap: 16rpx;
      
      .color-item {
        width: 60rpx;
        height: 60rpx;
        border-radius: 50%;
        transition: all 0.3s;
        
        &.active {
          transform: scale(1.2);
          box-shadow: 0 0 0 4rpx rgba(76, 175, 80, 0.3);
        }
      }
    }
  }
  
  .modal-actions .confirm {
    background: #4CAF50;
  }
}
</style>