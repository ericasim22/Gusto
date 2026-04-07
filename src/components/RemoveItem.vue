<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content remove-modal">
      <div class="modal-header">
        <h2>Remove Item</h2>
        <button class="btn-close btn-close-color" @click="$emit('close')" aria-label="Close"></button>
      </div>
      <p class="warning-text">This action cannot be undone</p>
      
      <div class="item-details-box">
        <h3 class="item-name">{{ item.name || 'Milk' }}</h3>
        
        <div class="detail-row">
          <span class="label">Quantity</span>
          <span class="value">{{ item.qty || '2 L' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Purchase Date</span>
          <span class="value">{{ item.purchase || 'XXX' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Expiry Date</span>
          <span class="value">{{ item.expiry || 'YYY' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Days to Expiry</span>
          <span class="value">{{ item.days || 'N' }}</span>
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn-danger" @click="$emit('confirm')">Confirm Deletion</button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  item: { type: Object, default: () => ({}) }
});
defineEmits(['close', 'confirm']);
</script>

<style lang="scss" scoped>
@use "sass:color";

.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba($black, 0.4);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.modal-content {
  background: $true-white;
  border: 6px solid $clay;
  border-radius: 1.5em;
  padding: 2em 3em;
  width: 90%;
  max-width: 500px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  h2 {
    color: $clay;
    font-size: 2.5em;
    font-weight: bold;
    margin: 0;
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
  padding-bottom: 1em;
}

.item-name {
  font-size: 1.8em;
  color: $clay;
  margin-bottom: 1.5em;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1em;
  font-weight: 600;
  color: $clay;
  font-size: 1.1em;
}

.modal-actions {
  display: flex;
  justify-content: center;
  margin-top: 2.5em;
}


.btn-danger {
  background-color: $red;
  color: $black;
  border: none;
  border-radius: 25px;
  padding: 0.75em 2em;
  font-weight: bold;
  font-size: 1.1em;
  cursor: pointer;
  transition: background-color 0.2s;
  
  &:hover { background-color: color.adjust($red, $lightness: -10%); }
}
</style>