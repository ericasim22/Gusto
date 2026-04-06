<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content edit-modal">
      <h2 class="modal-title">Edit Item</h2>
      
      <div class="edit-form-table">
        <div class="form-header">
          <div>Item Name</div>
          <div>Category</div>
          <div>Quantity</div>
          <div>Purchase Date</div>
          <div>Expiry Date</div>
          <div>Days to Expiry</div>
        </div>
        
        <div class="form-row">
          <div>
            <input type="text" class="pill-input" v-model="formData.name" />
          </div>
          <div>
            <select class="pill-input" v-model="formData.category">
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
          </div>
          <div class="qty-group">
            <input type="number" class="pill-input qty-input" v-model="formData.qty" />
            <select class="pill-input unit-input" v-model="formData.unit">
              <option value="pc">pc</option>
              <option value="g">g</option>
              <option value="tsp">tsp</option>
              <option value="tbsp">tbsp</option>
              <option value="cup">cup</option>
              <option value="ml">ml</option>
            </select>
          </div>
          <div>
            <input type="date" class="pill-input" v-model="formData.purchase" />
          </div>
          <div>
            <input type="date" class="pill-input" v-model="formData.expiry" />
          </div>
          <div class="days-display">
            <div class="pill-input-disabled">{{ formData.days }}</div>
          </div>
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn-cancel" @click="$emit('close')">Cancel</button>
        <button class="btn-save" @click="handleSave">Save</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, watch } from 'vue';
import { getDaysToExpiry } from '@/utils/dateToExpiry.js';

const props = defineProps({
  item: {
    type: Object,
    default: () => ({
      name: '',
      category: 'Miscellaneous / General',
      qty: 2,
      unit: 'ml',
      purchase: '',
      expiry: '',
      days: 'N'
    })
  }
});

const emit = defineEmits(['close', 'save']);

function dateReformat(dateStr) {
  if (!dateStr) return '';

  // already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr;
  }

  // DD-MM-YYYY
  if (/^\d{2}-\d{2}-\d{4}$/.test(dateStr)) {
    const [day, month, year] = dateStr.split('-');
    return `${year}-${month}-${day}`;
  }

  // DD/MM/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    const [day, month, year] = dateStr.split('/');
    return `${year}-${month}-${day}`;
  }
  return '';
}

function dateFormatForStorage(dateStr) {
  if (!dateStr) return '';

  // from YYYY-MM-DD to DD-MM-YYYY
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split('-');
    return `${day}-${month}-${year}`;
  }

  return dateStr;
}

const formData = reactive({
  ...props.item,
  purchase: dateReformat(props.item.purchase),
  expiry: dateReformat(props.item.expiry)
});

watch(
  () => props.item,
  (newVal) => {
    Object.assign(formData, {
      ...newVal,
      name: newVal.name || '',
      category: newVal.category || 'Miscellaneous / General',
      unit: newVal.unit || '',
      purchase: dateReformat(newVal.purchase),
      expiry: dateReformat(newVal.expiry)
    });
  },
  { immediate: true }
);

watch(
  () => formData.expiry,
  (newExpiry) => {
    if (newExpiry && newExpiry.length === 10) {
      const [year, month, day] = newExpiry.split('-');
      const eDate = new Date(year, month - 1, day);
      
      formData.days = getDaysToExpiry(eDate);
    } else {
      formData.days = 'N';
    }
  }
);

function handleSave() {
  if (formData.purchase > formData.expiry) {
    alert("Error: The purchase date cannot be after the expiry date.");
    return;
  }

  emit('save', {
    ...formData,
    purchase: dateFormatForStorage(formData.purchase),
    expiry: dateFormatForStorage(formData.expiry)
  });
}
</script>

<style lang="scss" scoped>
@use "sass:color";

.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba($black, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  font-family: 'Inter', sans-serif;
}

.modal-content {
  background: $true-white;
  border: 6px solid $clay;
  border-radius: 1.5em;
  padding: 2em 3em;
  width: 95%;
  max-width: 1400px;
}

.modal-title {
  color: $clay;
  font-size: 2.5em;
  font-weight: bold;
  margin-top: 0;
  margin-bottom: 1.5em;
  border-bottom: solid 3px $brown;
}

.edit-form-table {
  width: 100%;
}

.form-header, .form-row {
  display: grid;
  grid-template-columns: 2.5fr 2fr 1.5fr 1.5fr 1.5fr 1fr;
  gap: 1em;
  align-items: center;
  text-align: center;
}

.form-header {
  background-color: $green;
  padding: 1em 1.5em;
  font-weight: bold;
  color: $black;
  border-radius: 1.5em 1.5em 0 0;
}

.form-row {
  padding: 1.5em;
  border-radius: 0 0 1.5em 1.5em;
  border-bottom: solid 2px $dark-grey; 
}

.pill-input {
  width: 100%;
  background-color: $white;
  border: 2px solid $dark-grey;
  border-radius: 1.5em;
  padding: 0.5em;
  font-family: 'Inter', sans-serif;
  text-align: center;
  box-sizing: border-box;
  transition: background-color 0.2s, box-shadow 0.2s;

  &:hover {
    background-color: color.adjust($white, $lightness: -2.5%);
    box-shadow: 0.1em 0.1em $dark-grey;
  }
}

.pill-input-disabled {
  width: 100%;
  background-color: $light-beige;
  border: 2px solid $dark-grey;
  border-radius: 1.25em;
  border-color: transparent;
  padding: 0.5em;
  font-family: 'Inter', sans-serif;
  text-align: center;
}

.qty-group {
  display: flex;
  gap: 0.5em;
  justify-content: center;
  
  .qty-input { flex: 1; min-width: 0; }
  .unit-input { flex: 1; min-width: 0; }
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1em;
  margin-top: 1em;
}

.btn-cancel {
  background-color: $yellow;
  color: $black;
  border: none;
  border-radius: 1.25em;
  padding: 0.75rem 2rem;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover { background-color: color.adjust($yellow, $lightness: -10%); }
}

.btn-save {
  background-color: $green;
  color: $black;
  border: none;
  border-radius: 1.25em;
  padding: 0.75em 2.5em;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover { background-color: color.adjust($green, $lightness: -10%); }
}

</style>