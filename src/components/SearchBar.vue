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
        :value="inputValue"
        @input="updateValue"
        @focus="handleFocus"
        @blur="handleBlur"
      />
    </div>

    <ul v-if="dropdown && showResults && inputValue.trim()" class="dropdown-menu show w-100 shadow-sm mt-1">
      <template v-if="filteredPantry.length">
        <li v-for="item in filteredPantry" :key="`${item.name}-${item.qty}`">
          <button class="dropdown-item py-2" @mousedown.prevent="selectItem(item)">
            <div class="d-flex justify-content-between">
              <span>{{ item.name }}</span>
              <small class="text-muted">{{ item.qty }}</small>
            </div>
          </button>
        </li>
      </template>
      
      <li v-else class="dropdown-item py-1 text-center text-muted border-0 no-results">
        <em>No item found in Pantry</em>
      </li>

    </ul>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

// Define the inventory list passed from the parent RecipesPage / MyPantry
const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  items: {
    type: Array,
    default: () => []
  },
  dropdown: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue', 'selected']);

const showResults = ref(false);

const inputValue = computed(() => props.modelValue ?? '');

// Computed: Filter items prop based on user's search input
const filteredPantry = computed(() => {
  if (!props.items || !inputValue.value.trim()) return [];

  const search = inputValue.value.toLowerCase();

  return props.items.filter(i =>
    i.name && i.name.toLowerCase().includes(search)
  );
});

const updateValue = (e) => {
  const value = e.target.value;
  emit('update:modelValue', value);

  if (props.dropdown) {
    showResults.value = true;
  }
};

const handleFocus = () => {
  if (props.dropdown) {
    showResults.value = true;
  }
};

// Closes results dropdown after a short delay when the input loses focus
const handleBlur = () => {
  if (props.dropdown) {
    setTimeout(() => { showResults.value = false; }, 200);
  }
};

// Emits selected item to parent and clears search input
const selectItem = (item) => {
  emit('selected', item);
  emit('update:modelValue', '');
  showResults.value = false;
};
</script>

<style lang="scss" scoped>
@use "sass:color";
.search-bar {
  flex: 1;
  max-width: 800px;
  background: $tan;
  border-radius: 1.5em;
  padding: 0.5em 1.5em;
  display: flex;
  align-items: center;
  gap: 0.5em;
  border: 1px solid transparent;
  transition: border-color 0.2s ease-in-out;

  &:focus-within {
    border-color: rgba($black, 0.1);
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
    font-size: 0.95em;
    color: $black;

    &::placeholder {
      color: color.adjust($black, $lightness: 30%);
    }
  }
}

.dropdown-menu {
  border-radius: 1em;
  max-height: 250px;
  overflow-y: auto;
}
</style>