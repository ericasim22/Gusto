<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content text-center">
      <h2 class="modal-title">Missing Ingredients</h2>
      <p class="subtitle mt-3 mb-4">You don't have enough of the following items in your pantry:</p>
      
      <div class="missing-form-table mx-auto mt-2 mb-4">
        <div class="form-header">
          <div class="text-start ps-3">Item Name</div>
          <div class="text-center">Required</div>
          <div class="text-center">In Pantry</div>
        </div>
        
        <div class="table-body">
          <div v-for="(item, index) in missingItems" :key="index" class="form-row">
            <div class="text-start ps-3 text-truncate" :title="item.name">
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
  background: rgba($black, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 4000;
}

.modal-content {
  background: $true-white;
  border: 6px solid $brown;
  border-radius: 1.5em;
  padding: 2.5em 3em;
  width: 95%;
  min-width: 600px;
  max-width: 750px;
}

.modal-title {
  color: $brown;
  font-size: 2.5em;
  border-bottom: solid 3px $brown;
  padding-bottom: 0.2em;
}

.missing-form-table {
  width: 100%;
  min-width: 400px;
  max-width: 650px;
  border-radius: 1em;
  background-color: $true-white;
}

.form-header, .form-row {
  display: grid;
  grid-template-columns: 2fr 7.5em 7.5em; 
  gap: 1em;
  align-items: center;
}

.form-header {
  background-color: $green;
  padding: 1em;
  font-weight: bold;
  border-radius: 1em 1em 0 0;
  color: $brown;
}

.form-row {
  padding: 1em;
  border-bottom: solid 2px $grey;
}


.table-body {
  max-height: 30vh;
  min-width: 20em;
  overflow-y: auto;
  scrollbar-gutter: stable;
}

.pill-display {
  background-color: $light-beige;
  border-radius: 1.5em;
  padding: 0.5em;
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
  border-radius: 1.5em;
  padding: 0.75em 2em;
  font-weight: bold;
  border: none;
  transition: background-color 0.2s ease-in-out;
}

.btn-cancel {
  background-color: $red;

  &:hover {
    background-color: color.adjust($red, $lightness: -5%);
  }
}

.btn-cook {
  background-color: $yellow;

  &:hover {
    background-color: color.adjust($yellow, $lightness: -5%);
  }
}

.text-truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>