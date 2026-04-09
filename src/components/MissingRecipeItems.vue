<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content text-center">
      <h2 class="modal-title">Missing Ingredients</h2>
      <p class="subtitle mt-3 mb-1">You don't have enough of the following items in your pantry:</p>
      
      <div class="missing-form-table mx-auto mt-2 mb-4">
        <div class="form-header">
          <div class="text-start ps-3">Item Name</div>
          <div class="text-center">Required</div>
          <div class="text-center">In Pantry</div>
        </div>
        
        <div class="table-body">
          <div v-for="(item, index) in missingItems" :key="index" class="form-row">
            <div class="text-start fw-bold ps-3 text-truncate" :title="item.name">
              {{ item.name }}
            </div>
            
            <div class="text-center">
              <div class="pill-display">
                {{ item.need }} <span class="ms-1">{{ item.unit }}</span>
              </div>
            </div>
            
            <div class="text-center">
              <div class="pill-display text-danger">
                {{ item.have }} <span class="ms-1">{{ item.unit }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p class="fw-bold mb-4">Would you like to continue and cook this recipe anyway?</p>

      <div class="modal-actions d-flex justify-content-center gap-3">
        <button class="btn-cancel" @click="$emit('close')">Cancel</button>
        <button class="btn-cook" @click="$emit('cook-anyway')">Cook Anyway</button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  missingItems: { type: Array, required: true }
});
defineEmits(['close', 'cook-anyway']);
</script>

<style lang="scss" scoped>
@use "sass:color";

.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 4000;
}

.modal-content {
  background: $true-white;
  border: 6px solid $clay;
  border-radius: 24px;
  padding: 2.5rem 3rem;
  width: 95%;
  max-width: 750px;
}

.modal-title {
  color: $clay;
  font-size: 2.5rem;
  border-bottom: solid 3px $clay;
  padding-bottom: 0.5rem;
}

.missing-form-table {
  width: 100%;
  max-width: 650px;
  border-radius: 5px;
  border: 2px solid $grey; 
  background-color: $true-white;
}

.form-header, .form-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr; 
  gap: 1.5rem;
  align-items: center;
}

.form-header {
  background-color: $green;
  padding: 1rem;
  font-weight: 700;
  border-radius: 10px 10px 0 0;
  color: $brown;
}

.table-body {
  max-height: 40vh;
  overflow-y: auto;
}

.form-row {
  padding: 0.75rem 1rem;
  border-bottom: solid 2px $grey;
  
  &:last-child {
    border-bottom: none;
  }
}

.pill-display {
  background-color: $light-beige;
  border-radius: 20px;
  padding: 0.5rem 1rem;
  text-align: center;
  font-weight: 600;
  color: $black;
  display: flex;
  justify-content: center;
  align-items: center;

  &.text-danger {
    color: $red;
  }
}

.btn-cancel, .btn-cook {
  border-radius: 20px;
  padding: 0.75rem 2rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: transform 0.1s;
  
  &:hover { transform: scale(1.05); }
}

.btn-cancel { background: $grey; color: $black; }
.btn-cook { background: $yellow; color: $black; }

.text-truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>