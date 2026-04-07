<template>
  <div class="p-4 p-lg-5 pantry-container">
    <PageTitle class="page-title">My Pantry</PageTitle>

    <div class="controls-container">
      <div class="search-bar">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input type="text" placeholder="Search items by name..." v-model="searchQuery"/>
      </div>
      
      <div class="filters">
        <button class="filter-btn" :class="hasExpired ? 'red-tint' : 'yellow-tint'" @click="$emit('open-clear-expired')">
          Clear Expired
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-left: 4px;">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>

        <button class="filter-btn blue-tint" @click="toggleSort('expiry')">
          Expiry <svg 
              class="chevron-svg btn-chevron" 
              :class="{'rotated': sortMode === 'expiry' && !sortAscending}" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              stroke-width="2" 
              stroke-linecap="round" 
              stroke-linejoin="round"
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
        <button class="filter-btn green-tint" @click="toggleSort('az')">
          A – Z
          <svg 
              class="chevron-svg btn-chevron" 
              :class="{'rotated': sortMode === 'az' && !sortAscending}" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              stroke-width="2" 
              stroke-linecap="round" 
              stroke-linejoin="round"
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
      </div>
    </div>

    <div class="pantry-table">
      <div class="table-header">
        <div>Item Name</div>
        <div>Category</div>
        <div>Qty (Serving)</div>
        <div>Purchase Date</div>
        <div>Expiry Date</div>
        <div>Days to Expiry</div>
        <div>Expiring</div>
        <div></div>
      </div>

      <div v-for="item in displayedItems" :key="item.id" class="table-body">
        <div class="table-row parent-row" @click="item.expanded = !item.expanded">
          <div class="font-bold">{{ item.name }}</div>
          <div>
            <span v-if="!item.expanded">{{ item.subItems[0]?.category || 'Miscellaneous / General' }}</span>
          </div>

          <template v-for="(field, index) in 5" :key="index">
              <div>
                  <span v-if="!item.expanded">
                      {{ 
                        index === 0 ? `${getUrgentDetails(item).qty} ${getUrgentDetails(item).unit || ''}` :
                        index === 1 ? getUrgentDetails(item).purchase : 
                        index === 2 ? getUrgentDetails(item).expiry : 
                        index === 3 ? getUrgentDetails(item).days : ''
                      }}
                      <span v-if="index === 4" class="status-dot" :class="getUrgentDetails(item).status"></span>
                  </span>
              </div>
          </template>

          <div class="action-col">
              <svg 
                  class="chevron-svg"
                  :class="{ 'rotated': item.expanded }"
                  viewBox="0 0 24 24"
                  fill="none" 
                  stroke="currentColor" 
                  stroke-width="2" 
                  stroke-linecap="round" 
                  stroke-linejoin="round"
              >
                  <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
          </div>
      </div>
        <div v-if="item.expanded" class="child-rows-container">
          <div v-for="subItem in item.subItems" :key="subItem.id" class="table-row child-row">
            <div class="flex-align">
              {{ item.name }}
            </div>
            <div>{{ subItem.category || 'Miscellaneous / General' }}</div>
            <div>{{ subItem.qty }} {{ subItem.unit }}</div>
            <div>{{ subItem.purchase }}</div>
            <div>{{ subItem.expiry }}</div>
            <div>{{ subItem.days }}</div>
            <div>
              <span class="status-dot" :class="subItem.status"></span>
            </div>
            <div class="action-col">
              <button class="icon-btn" @click.stop="emitEdit(subItem)">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button class="icon-btn" @click.stop="emitDelete(subItem)">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            </div>
        </div>
      </div>
    </div>
  </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import PageTitle from '../components/PageTitle.vue';

const props = defineProps({
  items: {
    type: Array,
    required: true
  },
  hasExpired: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['open-edit', 'open-delete', 'open-clear-expired']);
const emitEdit = (item) => emit('open-edit', item);
const emitDelete = (item) => emit('open-delete', item);

const searchQuery = ref('');
const sortMode = ref('expiry');
const sortAscending = ref(true);

const toggleSort = (mode) => {
  if (sortMode.value === mode) {
    sortAscending.value = !sortAscending.value;
  } else {
    sortMode.value = mode;
    sortAscending.value = true;
  }
};

const getUrgentDetails = (item) => {
  if (!item.subItems || item.subItems.length === 0) {
    return { qty: '-', unit: '', purchase: '-', expiry: '-', days: '-', status: 'grey' };
  }

  return item.subItems.reduce((mostUrgent, current) => {
    const urgentDays = parseInt(mostUrgent.days);
    const currentDays = parseInt(current.days);
    
    const uVal = isNaN(urgentDays) ? 9999 : urgentDays;
    const cVal = isNaN(currentDays) ? 9999 : currentDays;
    
    return cVal < uVal ? current : mostUrgent;
  });
};

const displayedItems = computed(() => {
  let result = props.items.filter(item => 
    item.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );

  if (sortMode.value === 'az') {
    result.sort((a, b) => {
      const modifier = sortAscending.value ? 1 : -1;
      return a.name.localeCompare(b.name) * modifier;
    });
  } else if (sortMode.value === 'expiry') {
    result.sort((a, b) => {
      const modifier = sortAscending.value ? 1 : -1;
      let daysA = parseInt(getUrgentDetails(a).days);
      let daysB = parseInt(getUrgentDetails(b).days);
      if (isNaN(daysA)) daysA = 9999;
      if (isNaN(daysB)) daysB = 9999;
      return (daysA - daysB) * modifier;
    });
  }

  return result;
});
</script>

<style lang="scss" scoped>
@use "sass:color";

.controls-container {
  display: flex;
  justify-content: space-between;
  margin-bottom: 2rem;
  gap: 1rem;
}

.search-bar {
  flex: 1;
  max-width: 600px;
  background: $light-beige;
  border-radius: 20px;
  padding: 0.75rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  .search-icon {
    width: 20px;
    height: 20px;
    color: $dark-grey;
  }

  input {
    background: transparent;
    border: none;
    outline: none;
    width: 100%;
    font-size: 1rem;
  }
}

.filters {
  display: flex;
  gap: 1rem;
}

.filter-btn {
  border: none;
  border-radius: 20px;
  padding: 0.5rem 1.5rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  
  &.blue-tint { background-color: $light-blue; color: $black; }
  &.green-tint { background-color: $tan; color: $black; }
  &.yellow-tint { background-color: $yellow; color: $black; }
  &.red-tint { background-color: $red; color: $black; }
}

.pantry-table {
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
}

.table-header, .table-row {
  display: grid;
  grid-template-columns: 2fr 1.5fr 1.5fr 1.5fr 1.5fr 1.5fr 1fr 40px;
  align-items: center;
  padding: 1rem 1.5rem;
  text-align: center;
  
  & > div {
    min-height: 1.5rem; 
    display: flex;
    align-items: center;
    justify-content: center;
  }

  min-width: 0;
    overflow-wrap: break-word;
    word-wrap: break-word;

  & > div:first-child {
    justify-content: flex-start;
    text-align: left;
    padding-left: 0; 
  }
}

.flex-align {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  .icon-btn {
    flex-shrink: 0;
    width: 24px; 
  }
}

.table-header {
  background-color: $green;
  font-weight: 700;
  color: $black;
}

.table-row {
  border-bottom: 1px solid $true-white;
}

.parent-row {
  background-color: $light-green;
  cursor: pointer;
  transition: background-color 0.2s;
  
  &:hover { background-color: color.adjust($light-green, $lightness: -10%); }
}

.child-rows-container {
  background-color: $light-beige;
}

.child-row {
  border-bottom: 1px solid $true-white;
}

.font-bold {
  font-weight: 700;
}

.flex-align {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.status-dot {
  display: inline-block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  
  &.yellow { background-color: $yellow; }
  &.green { background-color: $green; }
  &.red { background-color: $red; }
}

.action-col {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.5rem;
}

.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  color: $dark-grey;
  
  &:hover { color: $black; }
}

.chevron-svg {
  width: 24px;
  height: 24px;
  color: $clay;
  transition: transform 0.3s ease;
  
  &.rotated {
    transform: rotate(180deg);
  }
}
</style>