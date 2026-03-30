<template>
  <tr>
    <td>
      <input type="text" v-model="item.name" class="form-control custom-input" placeholder="e.g. Pork Ribs" />
    </td>
    <td>
      <input type="number" v-model="item.quantity" class="form-control custom-input" min="1" placeholder="0" />
    </td>
    <td>
      <select v-model="item.unit" class="form-select custom-input">
        <option value="g">g</option>
        <option value="ml">ml</option>
        <option value="pc">pc</option>
      </select>
    </td>
    <td>
      <input type="date" v-model="item.purchaseDate" class="form-control custom-input" />
    </td>
    <td>
      <input type="date" v-model="item.expiryDate" class="form-control custom-input" />
    </td>
    <td class="action-cell">
      <button @click="$emit('remove')" class="icon-btn delete-btn" title="Remove Row">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
      </button>
    </td>
  </tr>
</template>

<script setup>
defineProps({
  item: {
    type: Object,
    required: true
  }
});

defineEmits(['remove']);
</script>

<style lang="scss" scoped>
@use "sass:color";

.custom-input {
  background-color: $white; 
  border: 1px solid $white;
  border-radius: 8px;
  padding: 10px;
  width: 100%;
  color: #262626; 
  transition: background-color 0.2s, border 0.2s;
}

.custom-input:focus {
  background-color: $white;
  border: 1px solid rgba(38, 38, 38, 0.2);
  outline: none;
}

.action-cell {
  text-align: center;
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

.delete-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.delete-btn:hover {
  transform: scale(1.1);
}
</style>