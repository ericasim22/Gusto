<template>
  <div class="modal-overlay" @click.self="handleCancel">
    <div class="modal-content remove-modal">
      <h2 class="modal-title">Remove Cooked Items</h2>
      <p class="subtitle">Confirm the quantities used for <strong>{{ recipe.name }}</strong>:</p>
      
      <div class="remove-form-table">
        <div class="form-header">
          <div class="text-left pe-4 px-4">Item Name</div>
          <div class="text-center">Required</div>
          <div class="text-center">In Pantry</div>
          <div class="text-center">Leftover</div>
        </div>
        
        <div v-for="(ing, index) in localIngredients" :key="index" class="form-row">
          <div class="text-end">
            <input type="text" class="pill-input name-input" v-model="ing.name" placeholder="Item Name" />
          </div>
          
          <div class="qty-group justify-content-center">
            <input type="number" class="pill-input" v-model.number="ing.requiredQty" />
            <span class="unit-text">pc</span>
          </div>

          <div class="pantry-display text-center d-flex justify-content-center">
            <div class="pill-input disabled d-flex align-items-center justify-content-center">
              {{ ing.pantryQty }} <span class="ms-1">pc</span>
            </div>
          </div>

          <div class="leftover-display text-center d-flex justify-content-center">
            <div 
              class="pill-input disabled d-flex align-items-center justify-content-center" 
              :class="{ 'text-danger': (ing.pantryQty - ing.requiredQty) < 0 }"
            >
              {{ ing.pantryQty - ing.requiredQty }} <span class="ms-1">pc</span>
            </div>
          </div>
        </div>
      </div>

      <button class="btn-add-row mt-3" @click="addRow">+ Add Row</button>

      <div class="modal-actions">
        <button class="btn-cancel" @click="handleCancel">Cancel</button>
        <button 
          class="btn-save" 
          :disabled="!isValid" 
          @click="$emit('confirm', localIngredients)"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, computed } from 'vue';

const props = defineProps({
  recipe: { type: Object, required: true },
  pantry: { type: Array, required: true }
});

const emit = defineEmits(['close', 'confirm']);

const getStockForName = (name) => {
  const pantryMatch = props.pantry.find(p => 
    p.name?.toLowerCase() === name?.toLowerCase()
  );
  return pantryMatch && pantryMatch.subItems
    ? pantryMatch.subItems.reduce((sum, sub) => sum + (Number(sub.qty) || 0), 0) 
    : 0;
};

// Initial state from recipe
const localIngredients = reactive(
  (props.recipe?.extendedIngredients || props.recipe?.ingredients || []).map(ing => {
    const name = ing.name || ing.originalName || "Unknown Item";
    return {
      name: name,
      requiredQty: ing.amount || 0,
      unit: 'pc',
      pantryQty: getStockForName(name)
    };
  })
);

// Function to add a new empty row
const addRow = () => {
  localIngredients.push({
    name: '',
    requiredQty: 0,
    unit: 'pc',
    pantryQty: 0
  });
};

// Validation: Check that no leftovers are negative and names aren't empty
const isValid = computed(() => {
  return localIngredients.every(ing => 
    ing.name.trim() !== '' && 
    (ing.pantryQty - ing.requiredQty) >= 0
  );
});

const handleCancel = () => {
  if (confirm("Abandon the item removal process? This will not update your pantry.")) {
    emit('close');
  }
};
</script>

<style lang="scss" scoped>
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
}

.modal-content {
  background: $true-white;
  border: 6px solid $brown;
  border-radius: 24px;
  padding: 2rem 3rem;
  width: 95%;
  max-width: 900px;
  max-height: 85vh;
  overflow-y: auto;
}

.modal-title {
    color: $brown;
    font-size: 2.5rem;
    margin-bottom: 0.5rem;
    border-bottom: solid 3px $brown;
}
.subtitle {
    margin-bottom: 2rem;
    color: #555; }

.form-header, .form-row {
  display: grid;
  grid-template-columns: 2fr 1.5fr 1.5fr 1fr;
  gap: 1rem;
  align-items: center;
}

.form-header {
  background-color: $green;
  padding: 0.75rem;
  font-weight: 700;
  border-radius: 12px 12px 0 0;
}

.form-row {
  padding: 1rem 0;
  border-bottom: solid 1px $grey; 
}

.pill-input {
  width: 80%;
  border: 2px solid $dark-grey;
  border-radius: 20px;
  padding: 0.5rem 1rem;
  text-align: center;
  &.disabled {
    background-color: $light-beige;
    border-color: transparent;
  }
}

.name-input {
  width: 90%;
  text-align: left;
}

.qty-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.unit-text {
  font-weight: 600;
  color: $brown;
  min-width: 25px;
}

.btn-add-row {
  background: none;
  border: 2px dashed $dark-grey;
  color: $clay;
  width: 100%;
  padding: 0.75rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  &:hover {
    background-color: $light-beige;
    border-color: $clay;
  }
}

.text-danger { color: $red; font-weight: bold; }

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

.btn-cancel, .btn-save {
  border-radius: 20px;
  padding: 0.75rem 2.5rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
}

.btn-cancel { background: $dark-grey; }
.btn-save { 
  background: $green;
  &:disabled { opacity: 0.5; cursor: not-allowed; }
}
</style>