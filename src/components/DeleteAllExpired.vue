<template>
  <div class="custom-modal-overlay" @click.self="$emit('close')">
    <div class="custom-modal-content">
      <div class="modal-header">
        <h2>Confirm Action</h2>
        <button class="close-btn" @click="$emit('close')">✖</button>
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

$true-white: #FFFFFF;
$terracotta: #A98467;
$clay: #6C584C;
$red: #FF8E7F;
$black: #262626;
$grey: #F1F1F1;

.custom-modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  font-family: 'Inter', sans-serif;
}

.custom-modal-content {
  background: $true-white;
  border: 6px solid $clay;
  border-radius: 24px;
  padding: 2rem 3rem;
  width: 90%;
  max-width: 500px;
  text-align: center;
  position: relative;
}

.modal-header {
  display: block;
  text-align: center;
  margin-bottom: 0.5rem;
  
  h2 {
    color: $clay;
    font-size: 2.5rem;
    font-weight: 700;
    margin: 0;
    text-align: center;
  }
}

.close-btn {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  background: none;
  border: none;
  font-size: 1.5rem;
  color: $clay;
  cursor: pointer;
  font-weight: bold;
  transition: transform 0.2s;
  
  &:hover {
    transform: scale(1.1);
  }
}

.warning-text {
  color: $terracotta;
  font-style: italic;
  margin-top: 0.5rem;
  margin-bottom: 2rem;
  border-bottom: 1px solid $clay;
  padding-bottom: 1rem;
}

.confirm-question {
  font-size: 1.3rem;
  color: $clay;
  margin-bottom: 2.5rem;
  line-height: 1.4;
}

.modal-actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.btn-cancel {
  background-color: $grey;
  color: $black;
  border: none;
  border-radius: 25px;
  padding: 0.75rem 2rem;
  font-weight: 700;
  font-size: 1.1rem;
  cursor: pointer;
  
  &:hover { background-color: color.adjust($grey, $lightness: -10%); }
}

.btn-danger {
  background-color: $red;
  color: $black;
  border: none;
  border-radius: 25px;
  padding: 0.75rem 2rem;
  font-weight: 700;
  font-size: 1.1rem;
  cursor: pointer;
  
  &:hover { background-color: color.adjust($red, $lightness: -10%); }
}
</style>