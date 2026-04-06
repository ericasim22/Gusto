<template>
  <tr>
    <td>
      <input type="text" v-model="item.name" class="form-control custom-input" placeholder="e.g. Rice" />
    </td>
    <td>
      <select v-model="item.category" class="form-select custom-input">
        <option value="Produce">Fresh Produce</option>
        <option value="Meat & Poultry">Meat & Poultry</option>
        <option value="Seafood">Seafood</option>
        <option value="Dairy & Eggs">Dairy & Eggs</option>
        <option value="Grains & Carbs">Grains & Carbs</option>
        <option value="Condiments & Spices">Spices & Condiments</option>
        <option value="Pantry Staples">Pantry Staples</option>
        <option value="Snacks & Sweets">Snacks & Sweets</option>
        <option value="Beverages & Alcohol">Beverages & Alcohol</option>
        <option value="Frozen Foods">Frozen Foods</option>
        <option value="Miscellaneous / General">Miscellaneous / General</option>
      </select>
    </td>
    <td>
      <input type="number" v-model="item.quantity" class="form-control custom-input" min="1" placeholder="0" />
    </td>
    <td>
      <select v-model="item.unit" class="form-select custom-input">
        <option value="pc">pc</option>
        <option value="g">g</option>
        <option value="tsp">tsp</option>
        <option value="tbsp">tbsp</option>
        <option value="cup">cup</option>
        <option value="ml">ml</option>
      </select>
    </td>
    <td>
      <input type="date" v-model="item.purchaseDate" class="form-control custom-input-date" />
    </td>
    <td>
      <input type="date" v-model="item.expiryDate" class="form-control custom-input-date" />
    </td>
    <td class="action-cell">
      <button @click="$emit('remove')" class="delete-btn" title="Remove Row">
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

.custom-input,
.custom-input-date {
  background-color: $grey; 
  border: 1px;
  border-radius: 8px;
  padding: 10px;
  width: 100%;
  color: #262626; 
  transition: background-color 0.2s, border 0.2s;
}

.custom-input-date {
  min-width: 170px;
}

tbody td {
  padding: 0.25em;
}

.action-cell {
  text-align: center;
}

.delete-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: $dark-grey;
  transition: color 0.2s;

  &:hover { color: color.adjust($black, $lightness: -5%) }
}
</style>