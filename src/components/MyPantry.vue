<template>
  <div class="pantry-container">
    <h1 class="page-title">My Pantry</h1>

    <div class="controls-container">
      <div class="search-bar">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input type="text" placeholder="Search items by name..." v-model="searchQuery"/>
      </div>
      
    <div class="filters">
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
        <div>Qty (Serving)</div>
        <div>Purchase Date</div>
        <div>Expiry Date</div>
        <div>Days to Expiry</div>
        <div>Expiring</div>
        <div></div> </div>

      <div v-for="item in displayedItems" :key="item.id" class="table-body">
        <div class="table-row parent-row" @click="item.expanded = !item.expanded">
            <div class="font-bold">{{ item.name }}</div>

            <template v-if="!item.expanded">
                <div>{{ getUrgentDetails(item).qty }}</div>
                <div>{{ getUrgentDetails(item).purchase }}</div>
                <div>{{ getUrgentDetails(item).expiry }}</div>
                <div>{{ getUrgentDetails(item).days }}</div>
                <div>
                    <span class="status-dot" :class="getUrgentDetails(item).status"></span>
                </div>
            </template>

            <template v-else>
                <div></div>
                <div></div>
                <div></div>
                <div></div>
                <div></div>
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
              <button class="icon-btn" @click="emitEdit(subItem)">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              {{ item.name }}
            </div>
            <div>{{ subItem.qty }}</div>
            <div>{{ subItem.purchase }}</div>
            <div>{{ subItem.expiry }}</div>
            <div>{{ subItem.days }}</div>
            <div>
              <span class="status-dot" :class="subItem.status"></span>
            </div>
            <div class="action-col">
              <button class="icon-btn delete-btn" @click="emitDelete(subItem)">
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

const props = defineProps({
  items: {
    type: Array,
    required: true
  }
});

const emit = defineEmits(['open-edit', 'open-delete']);

const emitEdit = (item) => emit('open-edit', item);
const emitDelete = (item) => emit('open-delete', item);

const searchQuery = ref('');
const sortMode = ref(null);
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
    return { qty: '-', purchase: '-', expiry: '-', days: '-', status: 'grey' };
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
$true-white: #FFFFFF;
$white: #FDFDFD;
$light-beige: #F5F2E8;
$tan: #F0EAD2;
$light-green: #DDE5B6;
$green: #ADC178;
$terracotta: #A98467;
$clay: #6C584C;
$yellow: #FFD970;
$red: #FF8E7F;
$blue: #338CF6;
$grey: #F1F1F1;
$dark-grey: #C7C7C7;
$black: #262626;

.pantry-container {
  margin-left: 50px;
  padding: 1rem 3rem;
  font-family: 'Inter', sans-serif;
  color: $black;
  min-height: 100vh;
}

.page-title {
  color: $clay;
  font-size: 3.5rem;
  font-weight: 700;
  margin-bottom: 2rem;
}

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
    font-family: 'Inter', sans-serif;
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
  
  &.blue-tint { background-color: rgba($blue, 0.15); color: $black; }
  &.green-tint { background-color: $tan; color: $black; }
}

.pantry-table {
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
}

.table-header, .table-row {
  display: grid;
  grid-template-columns: 2fr 1.5fr 1.5fr 1.5fr 1.5fr 1fr 0.5fr;
  align-items: center;
  padding: 1rem 1.5rem;
  text-align: left;
}

.table-header {
  background-color: $green;
  font-weight: 700;
  color: $black;
}

.table-row {
  border-bottom: 2px solid $true-white;
}

.parent-row {
  background-color: $light-green;
  cursor: pointer;
  transition: background-color 0.2s;
  
  &:hover { background-color: darken($light-green, 5%); }
}

.child-rows-container {
  background-color: $light-beige;
}

.child-row {
  border-bottom: 1px solid $true-white;
}

.font-bold { font-weight: 700; }
.flex-align { display: flex; align-items: center; gap: 0.75rem; }

.status-dot {
  display: inline-block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  
  &.yellow { background-color: $yellow; }
  &.green { background-color: $green; }
}

.action-col {
  text-align: right;
}

.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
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