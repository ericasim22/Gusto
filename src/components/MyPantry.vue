<template>
  <div class="p-4 p-lg-5 pantry-container">
    <PageTitle class="page-title">My Pantry</PageTitle>

    <div class="controls-container row g-2 flex-wrap">
      <div class="col-12 col-lg-6">
        <SearchBar class="search-bar-custom" v-model="searchQuery" />
      </div>
      
      <div class="col-12 col-lg d-flex justify-content-lg-end">
        <div class="filter">
          <button class="filter-btn green-tint" @click="$emit('open-custom-meal')">
            Cook Custom Meal
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-left: 4px;">
              <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path>
              <path d="M7 2v20"></path>
              <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path>
            </svg>
          </button>

          <button class="filter-btn" :class="hasExpired ? 'red-tint' : 'yellow-tint'" @click="$emit('open-clear-expired')">
            Clear Expired
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-left: 4px;">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>

          <select class="filter-btn grey-tint sort-dropdown" v-model="currentSort">
            <option value="expiry-asc">Expiry (Soonest)</option>
            <option value="expiry-desc">Expiry (Latest)</option>
            <option value="az-asc">Name (A - Z)</option>
            <option value="az-desc">Name (Z - A)</option>
          </select>
        </div>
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
          <div class="fw-bold">{{ item.name }}</div>
          <div>
            <span v-if="!item.expanded">{{ item.subItems[0]?.category || 'Misc / Others' }}</span>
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
            <div>{{ subItem.category || 'Misc / Others' }}</div>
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
import SearchBar from '@/components/SearchBar.vue';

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

const emit = defineEmits(['open-edit', 'open-delete', 'open-clear-expired', 'open-custom-meal']);
const emitEdit = (item) => emit('open-edit', item);
const emitDelete = (item) => emit('open-delete', item);

const searchQuery = ref('');
// Replaced toggle tracking with a single state for the dropdown
const currentSort = ref('expiry-asc');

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

  if (currentSort.value.startsWith('az')) {
    const modifier = currentSort.value === 'az-asc' ? 1 : -1;
    result.sort((a, b) => a.name.localeCompare(b.name) * modifier);
  } else if (currentSort.value.startsWith('expiry')) {
    const modifier = currentSort.value === 'expiry-asc' ? 1 : -1;
    result.sort((a, b) => {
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
  margin-bottom: 2em;
}

.search-bar-custom {
  min-width: 100%;
}

.filter-btn {
  height: 3em;
  border: none;
  border-radius: 10em;
  padding: 0 1.5em;
  font-weight: 600;
  font-size: 0.8em;
  display: inline-flex;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  color: $black;
  overflow: hidden;
  white-space:nowrap;
  transition: background-color 0.2s ease;

  &.grey-tint { 
    background-color: $grey;
    cursor: pointer;
    &:hover:not(:focus) { background-color: color.adjust($grey, $lightness: -10%); }
  }

  &.green-tint {  
    background-color: $green;
    &:hover { background-color: color.adjust($green, $lightness: -10%); }
  }

  &.yellow-tint {  
    background-color: $yellow;
    &:hover { background-color: color.adjust($yellow, $lightness: -10%); }
  }

  &.red-tint {  
    background-color: $red;
    &:hover { background-color: color.adjust($red, $lightness: -10%); }
  }
}

.filter {
  display: flex;
  gap: 0.5em;
  flex-wrap: nowrap;
}

@media (max-width: 1400px) {
  .controls-container {
    flex-wrap: wrap;
  }

  .filter {
    flex-direction: column;
    width: 100%;
  }

  .filter .filter-btn {
    width: 100%;
  }
}

.sort-dropdown {
  outline: none;
  padding-right: 1em;
  text-align: center;
}

.pantry-table {
  border-radius: 0.5em;
  overflow-x: auto;
  overflow-y: hidden;
  width: 100%;
}

.table-header,
.table-row {
  display: grid;
  grid-template-columns:
    minmax(180px, 2fr)
    minmax(130px, 1.5fr)
    minmax(100px, 1.5fr)
    minmax(130px, 1.5fr)
    minmax(130px, 1.5fr)
    minmax(100px, 1.5fr)
    minmax(80px, 1fr)
    40px;
  padding: 1em 1.5em;
  text-align: center;
  overflow-wrap: break-word;
  word-wrap: break-word;

  & > div:first-child {
    justify-content: flex-start;
    text-align: left;
    padding-left: 0; 
  }
}

.table-header {
  background-color: $green;
  font-weight: bold;
  color: $black;
}

.table-row {
  border-bottom: 1px solid $true-white;
}

.flex-align {
  display: flex;
  align-items: center;
  gap: 0.75em;

  .icon-btn {
    flex-shrink: 0;
    width: 1.5em; 
  }
}

.parent-row {
  background-color: $light-green;
  transition: background-color 0.2s ease-in-out;
  
  &:hover { background-color: color.adjust($light-green, $lightness: -10%); }
}

.child-rows-container {
  background-color: $light-beige;
}

.child-row {
  border-bottom: 1px solid $true-white;
}

.status-dot {
  display: inline-block;
  width: 1em;
  height: 1em;
  border-radius: 50%;
  
  &.yellow { background-color: $yellow; }
  &.green { background-color: $green; }
  &.red { background-color: $red; }
}

.action-col {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.5em;
}

.icon-btn {
  background: none;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.25em;
  color: $dark-grey;
  
  &:hover { color: $black; }
}

.chevron-svg {
  width: 1.5em;
  height: 1.5em;
  color: $clay;
  transition: transform 0.2s ease-in-out;
  
  &.rotated {
    transform: rotate(180deg);
  }
}
</style>