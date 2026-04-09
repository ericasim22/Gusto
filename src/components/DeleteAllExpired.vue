<template>
  <div class="custom-modal-overlay" @click.self="$emit('close')">
    <div class="custom-modal-content">
      <div class="modal-header">
        <h2>Delete All Expired</h2>
        <button class="btn-close position-absolute top-0 end-0 m-4" @click="$emit('close')"></button>
      </div>
      <p class="warning-text">This action cannot be undone</p>
      
      <h3 class="confirm-question">
        Are you sure you want to permanently remove all expired items from your pantry?
      </h3>

      <div class="modal-actions">
        <button class="btn-cancel" @click="$emit('close')">Cancel</button>
        <button class="btn-danger" @click="$emit('confirm')">Confirm Deletion</button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineEmits(['close', 'confirm']);
</script>

<style lang="scss" scoped>
@use "sass:color";

.custom-modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba($black, 0.4);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  font-family: 'Inter', sans-serif;
}

.custom-modal-content {
  background: $true-white;
  border: 6px solid $clay;
  border-radius: 1.5em;
  padding: 2em 3em;
  width: 90%;
  max-width: 600px;
  text-align: center;
  position: relative;
}

.modal-header {
  display: block;
  text-align: center;
  margin-bottom: 0.5em;
  
  h2 {
    color: $clay;
    font-size: 2em;
    font-weight: bold;
    margin: 0;
    text-align: center;
  }
}

.btn-close {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%234B3131'%3e%3cpath d='M.293.293a1 1 0 0 1 1.414 0L8 6.586 14.293.293a1 1 0 1 1 1.414 1.414L9.414 8l6.293 6.293a1 1 0 0 1-1.414 1.414L8 9.414l-6.293 6.293a1 1 0 0 1-1.414-1.414L6.586 8 .293 1.707a1 1 0 0 1 0-1.414'/%3e%3c/svg%3e");
  
  &:hover {
    transform: scale(1.1);
  }

  &:focus {
    box-shadow: none;
  }
}

.warning-text {
  color: $terracotta;
  font-style: italic;
  margin-top: 0.5em;
  margin-bottom: 2em;
  border-bottom: 1px solid $clay;
  padding-bottom: 0.5em;
}

.confirm-question {
  font-size: 1.2em;
  color: $clay;
  margin-bottom: 2.5em;
  line-height: 1.4;
}

.modal-actions {
  display: flex;
  justify-content: center;
  gap: 1em;
}

.btn-cancel {
  background-color: $grey;
  color: $black;
  border: none;
  border-radius: 1.5em;
  padding: 0.75em 2em;
  font-weight: bold;
  font-size: 1.1em;
  cursor: pointer;
  transition: background-color 0.2s ease;
  
  &:hover { background-color: color.adjust($grey, $lightness: -10%); }
}

.btn-danger {
  background-color: $red;
  color: $black;
  border: none;
  border-radius: 1.5em;
  padding: 0.75em 2em;
  font-weight: bold;
  font-size: 1.1em;
  cursor: pointer;
  transition: background-color 0.2s ease;
  
  &:hover { background-color: color.adjust($red, $lightness: -10%); }
}
</style>