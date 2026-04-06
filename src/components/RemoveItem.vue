<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content remove-modal">
      <div class="modal-header">
        <h2>Remove Item</h2>
        <button class="close-btn" @click="$emit('close')">✖</button>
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
  max-width: 500px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  h2 {
    color: $clay;
    font-size: 2.5rem;
    font-weight: 700;
    margin: 0;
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

.item-name {
  font-size: 1.8rem;
  color: $clay;
  margin-bottom: 1.5rem;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  font-weight: 600;
  color: $clay;
  font-size: 1.1rem;
}

.modal-actions {
  display: flex;
  justify-content: center;
  margin-top: 2.5rem;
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