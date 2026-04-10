<template>
  <div class="modal-overlay" @click.self="handleCancel">
    <div class="modal-content remove-modal">
      <h2 class="modal-title">Remove Cooked Items</h2>
      <p class="subtitle">Confirm the quantities used for <strong>{{ recipe.name }}</strong>.</p>
      
      <div class="remove-form-table">
        <div class="form-header">
          <div class="text-start ps-3">Item Name</div>
          <div class="text-center">Required</div>
          <div class="text-center">In Pantry</div>
          <div class="text-center">Leftover</div>
          <div></div>
        </div>
        
        <div v-for="(ing, index) in localIngredients" :key="index" class="form-row">
          <div class="text-start position-relative">
            <input 
              type="text" 
              class="pill-input name-input" 
              v-model="ing.name" 
              placeholder="Search item..."
              @focus="ing.showSuggestions = true"
              @blur="ing.showSuggestions = false"
              @input="ing.showSuggestions = true"
            />
            
            <ul v-if="ing.showSuggestions && filteredPantry(ing.name).length" class="suggestions-list">
              <li 
                v-for="item in filteredPantry(ing.name)" 
                :key="item.name"
                @mousedown.prevent="selectIngredient(ing, item)"
              >
                {{ item.name }}
              </li>
            </ul>

            <div v-if="ing.name && !isItemInPantry(ing.name) && !ing.showSuggestions" class="error-text">Item not found</div>
          </div>
          
          <div class="qty-group-wrapper position-relative">
            <div class="qty-group">
              <input type="number" class="pill-input qty-input" v-model.number="ing.requiredQty" min="0" />
              <select class="pill-input unit-input" v-model="ing.unit">
                <option value="g">g</option>
                <option value="ml">ml</option>
                <option value="pc">pc</option>
                <option value="tsp">tsp</option>
                <option value="tbsp">tbsp</option>
                <option value="cup">cup</option>
              </select>
            </div>
            <div v-if="ing.name && isItemInPantry(ing.name) && !isUnitMatch(ing)" class="error-text error-unit">Unit mismatch</div>
          </div>

          <div class="text-center">
            <div class="pill-input disabled d-flex justify-content-center align-items-center">
              {{ getStockForIngredient(ing) }} <span class="ms-1">{{ ing.unit }}</span>
            </div>
          </div>

          <div class="text-center">
            <div 
              class="pill-input disabled d-flex justify-content-center align-items-center" 
              :class="{ 'text-danger': getCumulativeLeftover(index) < 0 }"
            >
              {{ getCumulativeLeftover(index) }} <span class="ms-1">{{ ing.unit }}</span>
            </div>
          </div>

          <div class="text-center d-flex justify-content-center align-items-center">
            <button class="icon-btn delete-btn" @click="removeRow(index)">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn-add-row" @click="addRow">+ Add Table Row</button>
        <button class="btn-cancel" @click="handleCancel">Cancel</button>
        <button 
          class="btn-del" 
          :disabled="!isValid || isProcessing" 
          @click="handleConfirmDelete"
        >
          {{ isProcessing ? 'Processing...' : 'Delete All' }}
        </button>
      </div>
    </div>

    <Transition name="toast">
      <div v-if="showToast" class="custom-toast shadow-lg">
        <div class="toast-content">
          <div class="check-icon">✓</div>
          <div class="toast-text">
            <strong>Success!</strong>
            <p>Pantry updated based on your cooking.</p>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { reactive, computed, ref } from 'vue';

const props = defineProps({
  recipe: { type: Object, required: true },
  pantry: { type: Array, required: true }
});

const emit = defineEmits(['close', 'confirm']);

const showToast = ref(false);
const isProcessing = ref(false);

const isItemInPantry = (name) => {
  return props.pantry.some(p => p.name?.toLowerCase() === name?.toLowerCase());
};

const isUnitMatch = (ing) => {
  const pantryMatch = props.pantry.find(p => p.name?.toLowerCase() === ing.name?.toLowerCase());
  if (!pantryMatch) return false;
  return pantryMatch.subItems.some(sub => sub.unit === ing.unit);
};

const getStockForIngredient = (ing) => {
  const pantryMatch = props.pantry.find(p => p.name?.toLowerCase() === ing.name?.toLowerCase());
  if (!pantryMatch) return 0;
  return pantryMatch.subItems
    .filter(sub => sub.unit === ing.unit)
    .reduce((sum, sub) => sum + (Number(sub.qty) || 0), 0);
};

// Autocomplete logic
const pantryOptions = computed(() => {
  return props.pantry.map(p => ({
    name: p.name,
    subItems: p.subItems
  }));
});

const filteredPantry = (query) => {
  if (!query) return pantryOptions.value;
  const lowerQuery = query.toLowerCase();
  return pantryOptions.value.filter(p => p.name.toLowerCase().includes(lowerQuery));
};

const selectIngredient = (ing, selectedPantryItem) => {
  ing.name = selectedPantryItem.name;
  
  // Autofill the unit based on the first sub-item in the pantry to prevent mismatch
  if (selectedPantryItem.subItems && selectedPantryItem.subItems.length > 0) {
    ing.unit = selectedPantryItem.subItems[0].unit;
  }
  
  ing.showSuggestions = false;
};

// Check if there are any ingredients passed in. If not, start with an empty row.
let initialIngredients = (props.recipe?.extendedIngredients || props.recipe?.ingredients || []).map(ing => ({
  name: ing.name || ing.originalName || "",
  requiredQty: ing.amount || 0,
  unit: ing.unit || 'pc',
  showSuggestions: false
}));

if (initialIngredients.length === 0) {
  initialIngredients.push({ name: '', requiredQty: 0, unit: 'pc', showSuggestions: false });
}

const localIngredients = reactive(initialIngredients);

const getCumulativeLeftover = (currentIndex) => {
  const targetIng = localIngredients[currentIndex];
  if (!targetIng || !targetIng.name) return 0;

  const initialStock = getStockForIngredient(targetIng);

  let cumulativeUsed = 0;
  for (let i = 0; i <= currentIndex; i++) {
    const ing = localIngredients[i];
    if (ing.name?.toLowerCase() === targetIng.name?.toLowerCase() && ing.unit === targetIng.unit) {
      cumulativeUsed += (Number(ing.requiredQty) || 0);
    }
  }

  return initialStock - cumulativeUsed;
};

// add row
const addRow = () => {
  localIngredients.push({ name: '', requiredQty: 0, unit: 'pc', showSuggestions: false });
};

// delete row
const removeRow = (index) => {
  localIngredients.splice(index, 1);
};

const isValid = computed(() => {
  return localIngredients.length > 0 && localIngredients.every((ing, index) => {
    return (
      ing.name.trim() !== '' && 
      ing.requiredQty > 0 && 
      isItemInPantry(ing.name) &&
      isUnitMatch(ing) &&
      getCumulativeLeftover(index) >= 0
    );
  });
});

const handleConfirmDelete = () => {
  const confirmMsg = "Are you sure? This will remove these items from your inventory permanently.";
  
  if (window.confirm(confirmMsg)) {
    emit('confirm', localIngredients);
  }
};

const handleCancel = () => {
  if (confirm("Abandon the item removal process? This will not update your pantry.")) {
    emit('close');
  }
};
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
  z-index: 3000;
}

.modal-content {
  background: $true-white;
  border: 6px solid $brown;
  border-radius: 1.5em;
  padding: 2em 3em;
  width: 95%;
  min-width: 650px;
  max-width: 1100px;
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
  color: $terracotta;
  font-style: italic;
}

.form-header, .form-row {
  display: grid;
  grid-template-columns: 1.5fr 1.6fr 0.8fr 0.8fr 0.4fr; 
  gap: 1.5em;
  align-items: center;
}

.form-header {
  background-color: $green;
  padding: 1em 1.5em;
  font-weight: bold;
  color: $black;
  border-radius: 1.5em 1.5em 0 0;
}

.form-row {
  padding: 1em;
  border-bottom: solid 2px $dark-grey; 
}

.pill-input {
  width: 100%;
  background-color: $white;
  border: 2px solid $dark-grey;
  border-radius: 1.5em;
  padding: 0.5em;
  text-align: center;
  box-sizing: border-box;
  transition: background-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out;

  &:hover:not(.disabled) {
    background-color: color.adjust($white, $lightness: -2.5%);
    box-shadow: 0.1em 0.1em $dark-grey;
  }

  &.disabled {
    width: 100%;
    background-color: $light-beige;
    border: 2px solid $dark-grey;
    border-radius: 1.25em;
    border-color: transparent;
    padding: 0.5em;
    text-align: center;
    pointer-events: none;
  }
}

.name-input {
  text-align: left;
  padding-left: 1em;
}

/* Dropdown styling */
.suggestions-list {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: $true-white;
  border: 2px solid $dark-grey;
  border-radius: 1em;
  margin-top: 0.25em;
  padding: 0;
  list-style: none;
  max-height: 150px;
  overflow-y: auto;
  z-index: 10;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);

  li {
    padding: 0.75em 1em;
    cursor: pointer;
    transition: background-color 0.2s;
    border-bottom: 1px solid rgba($dark-grey, 0.1);

    &:last-child {
      border-bottom: none;
    }

    &:hover {
      background-color: $light-beige;
    }
  }
}

.qty-group-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qty-group {
  display: flex;
  gap: 0.5em;
  justify-content: center;
  
  .qty-input { flex: 1; min-width: 0; }
  .unit-input { flex: 1; min-width: 0; }
}

.error-text {
  color: $red;
  font-size: 0.75em;
  position: absolute;
  bottom: -16px;
  white-space: nowrap;
  width: 100%;
  text-align: center;
}

.error-unit {
  width: 100%;
  text-align: center;
}

.icon-btn {
  background: none;
  border: none;
  color: $brown;
  transition: all 0.1s ease-in-out;
  
  &:hover {
    color: $red;
  }
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1em;
  margin-top: 2.5em;
}

.text-danger {
  color: $red;
  font-weight: bold;
}

.btn-add-row,
.btn-cancel,
.btn-del {
  color: $black;
  border: none;
  border-radius: 1.25em;
  padding: 0.75em 2em;
  font-weight: bold;
  transition: background-color 0.2s ease-in-out;
}

.btn-add-row {
  background-color: $green;
  &:hover { background-color: color.adjust($green, $lightness: -10%); }
}

.btn-cancel {
  background-color: $yellow;
  &:hover { background-color: color.adjust($yellow, $lightness: -10%); }
}

.btn-del {
  background-color: $red;
  &:hover { background-color: color.adjust($red, $lightness: -10%); }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
</style>