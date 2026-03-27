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
        <option value="pc">pcs</option>
      </select>
    </td>
    <td>
      <input type="date" v-model="item.purchaseDate" class="form-control custom-input" />
    </td>
    <td>
      <input type="date" v-model="item.expiryDate" class="form-control custom-input" />
    </td>
    <td class="action-cell">
      <button @click="$emit('remove')" class="delete-btn" title="Remove Row">
        🗑️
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

.custom-input {
  background-color: #ffffff; 
  border: 1px solid #ffffff;
  border-radius: 8px;
  padding: 10px;
  width: 100%;
  color: #262626; 
  transition: background-color 0.2s, border 0.2s;
}

.custom-input:focus {
  background-color: #ffffff;
  border: 1px solid rgba(38, 38, 38, 0.2);
  outline: none;
}

.action-cell {
  text-align: center;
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