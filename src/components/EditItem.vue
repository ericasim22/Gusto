<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content edit-modal">
      <h2 class="modal-title">Edit Item</h2>
      
      <div class="edit-form-table">
        <div class="form-header">
          <div>Item Name</div>
          <div>Quantity</div>
          <div>Purchase Date</div>
          <div>Expiry Date</div>
          <div>Days to Expiry</div>
        </div>
        
        <div class="form-row">
          <div>
            <input type="text" class="pill-input" v-model="formData.name" />
          </div>
          <div class="qty-group">
            <input type="number" class="pill-input qty-input" v-model="formData.qty" />
            <!-- <input type="text" class="pill-input unit-input" v-model="formData.unit" /> -->
            <select class="pill-input unit-input" v-model="formData.unit">
              <option value="ml">ml</option>
              <option value="g">g</option>
              <option value="pcs">pcs</option>
            </select>
          </div>
          <div>
            <input type="date" class="pill-input" v-model="formData.purchase" />
          </div>
          <div>
            <input type="date" class="pill-input" v-model="formData.expiry" />
          </div>
          <div class="days-display">
            <div class="pill-input disabled">{{ formData.days }}</div>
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

const props = defineProps({
  item: {
    type: Object,
    default: () => ({
      name: '',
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
    console.log('props.item =', newVal);

    Object.assign(formData, {
      ...newVal,
      name: newVal.name || '',
      purchase: dateReformat(newVal.purchase),
      expiry: dateReformat(newVal.expiry)
    });
  },
  { immediate: true }
);

function handleSave() {
  emit('save', {
    ...formData,
    purchase: dateFormatForStorage(formData.purchase),
    expiry: dateFormatForStorage(formData.expiry)
  });
}
</script>

<style lang="scss" scoped>
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  font-family: 'Inter', sans-serif;
}

.modal-content {
  background: $true-white;
  border: 6px solid $clay;
  border-radius: 24px;
  padding: 2rem 3rem;
  width: 90%;
  max-width: 900px;
}

.modal-title {
  color: $clay;
  font-size: 2.5rem;
  font-weight: 700;
  margin-top: 0;
  margin-bottom: 1.5rem;
  border-bottom: solid 3px $brown;
}

.edit-form-table {
  width: 100%;
}

.form-header, .form-row {
  display: grid;
  grid-template-columns: 1.5fr 1.5fr 1.5fr 1.5fr 1fr;
  gap: 1rem;
  align-items: center;
  text-align: center;
}

.form-header {
  background-color: $green;
  padding: 1rem;
  font-weight: 700;
  color: $black;
}

.form-row {
  padding: 1.5rem 0;
  border-bottom: solid 2px $grey; 
}

.pill-input {
  width: 100%;
  background-color: white;
  border: 2px solid $dark-grey;
  border-radius: 20px;
  padding: 0.5rem;
  font-family: 'Inter', sans-serif;
  text-align: center;
  box-sizing: border-box;
  
  &.disabled {
    background-color: $light-beige;
    border-color: transparent;
    color: $black;
  }
}

.qty-group {
  display: flex;
  gap: 0.5rem;
  
  .qty-input { width: 5.5em; }
  .unit-input { width: 3.5em; }
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.btn-cancel {
  background-color: $dark-grey;
  color: $black;
  border: none;
  border-radius: 20px;
  padding: 0.75rem 2rem;
  font-weight: 700;
  cursor: pointer;
}


.btn-save {
  background-color: $green;
  color: $black;
  border: none;
  border-radius: 20px;
  padding: 0.75rem 2.5rem;
  font-weight: 700;
  cursor: pointer;
}

</style>