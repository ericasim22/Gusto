<template>
  <div class="search-wrapper position-relative">
    <div class="search-bar">
      <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
      
      <input 
        type="text" 
        placeholder="Search items by name..." 
        v-model="searchQuery"
        @focus="showResults = true"
        @blur="handleBlur"
      />
    </div>

    <ul v-if="showResults && filteredPantry.length > 0" class="dropdown-menu show w-100 shadow-sm mt-1">
      <li v-for="item in filteredPantry" :key="item.name">
        <button class="dropdown-item py-2" @mousedown="selectItem(item)">
          <div class="d-flex justify-content-between">
            <span>{{ item.name }}</span>
            <small class="text-muted">{{ item.qty }}</small>
          </div>
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const emit = defineEmits(['selected']);
const searchQuery = ref('');
const showResults = ref(false);

// Mock Pantry Data
// change to firebase later
const pantry = [
  { name: 'Egg', qty: '12 PC' },
  { name: 'Tomato', qty: '5 PC' },
  { name: 'Rice', qty: '2 KG' },
  { name: 'Onion', qty: '3 PC' },
  { name: 'Milk', qty: '1 L' }
];

const filteredPantry = computed(() => {
  if (!searchQuery.value) return [];
  return pantry.filter(i => 
    i.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

const selectItem = (item) => {
  emit('selected', item);
  searchQuery.value = '';
  showResults.value = false;
};

const handleBlur = () => {
  setTimeout(() => { showResults.value = false; }, 200);
};
</script>

<style lang="scss" scoped>
@use "sass:color";
.search-bar {
  flex: 1;
  max-width: 800px;
  background: $tan;
  border-radius: 20px;
  padding: 0.5rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border: 1px solid transparent;
  transition: border-color 0.2s;

  &:focus-within {
    border-color: rgba(0,0,0,0.1);
  }

  .search-icon {
    width: 20px;
    height: 20px;
    color: $black;
  }

  input {
    border: none;
    background: transparent;
    width: 100%;
    outline: none;
    font-size: 0.95rem;
    color: $black;

    &::placeholder {
      color: color.adjust($black, $lightness: 30%);
    }
  }
}

.dropdown-menu {
  border-radius: 12px;
  max-height: 250px;
  overflow-y: auto;
}
</style>