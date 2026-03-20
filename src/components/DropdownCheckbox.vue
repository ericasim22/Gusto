<template>
  <div class="dropdown mb-2">
    <button 
      class="filter-btn w-100 rounded-pill d-flex justify-content-between align-items-center" 
      type="button" 
      data-bs-toggle="dropdown" 
      data-bs-auto-close="outside"
      aria-expanded="false"
    >
      <div class="d-flex align-items-center">
        <i class="bi bi-chevron-down me-2"></i>
        <span>{{ title }}</span>
      </div>
      
      <span class="count-badge">
        {{ isSingle && modelValue.length ? modelValue[0] : `[${modelValue.length}]` }}
      </span>
    </button>
    
    <div class="dropdown-menu p-3 w-100 shadow border-0">
      <div v-for="option in options" :key="option" class="form-check mt-1 mb-1">
        <input 
          class="form-check-input" 
          type="checkbox" 
          :id="option" 
          :value="option" 
          :checked="modelValue.includes(option)"
          @change="toggleOption(option)"
        >
        <label class="form-check-label" :for="option">{{ option }}</label>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  title: String,
  options: Array,
  modelValue: Array,
  isSingle: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue']);

const toggleOption = (option) => {
  if (props.isSingle) {
    // Single Select: if already selected, clear it; otherwise, make it the only selection
    const newValue = props.modelValue.includes(option) ? [] : [option];
    emit('update:modelValue', newValue);
  } else {
    // Multi Select: standard toggle logic
    const newValue = [...props.modelValue];
    const index = newValue.indexOf(option);
    if (index > -1) {
      newValue.splice(index, 1);
    } else {
      newValue.push(option);
    }
    emit('update:modelValue', newValue);
  }
};
</script>

<style lang="scss" scoped>
.filter-btn {
  background-color: $light-bright-green;
  border: none;
  padding: 12px 20px;
  color: $brown;
  font-weight: bold;
  transition: opacity 0.2s;
  &:hover { opacity: 0.9; }
}
.count-badge {
    font-family: 'Inter', sans-serif;
    font-weight: 600;
}
.dropdown-menu {
    max-height: 300px;
    overflow-y: auto;
    border-radius: 15px;
}
</style>