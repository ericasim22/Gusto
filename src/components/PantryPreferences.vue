<template>
  <div class="settings-section">
    <h2 class="section-title">Pantry Preferences</h2>
    <div class="label-input-wrap">
      <label>Expiry Notification (days)</label>
      <input
        type="number"
        :value="expiryDays"
        @input="$emit('update:expiryDays', Number($event.target.value))"
        :disabled="!isEditing"
        min="1"
        max="30"
        @keydown="blockInvalidExpiryKeys"
      />
    </div>
    <div class="dietary-section">
      <label class="dietary-heading">Dietary Preferences</label>
      <div class="dietary-grid">
        <label v-for="pref in dietaryOptions" :key="pref" class="checkbox-label">
          <input
            type="checkbox"
            :value="pref"
            :checked="selectedDietary.includes(pref)"
            @change="toggleDietary(pref)"
            :disabled="!isEditing"
          />
          <span :class="{ 'checked': selectedDietary.includes(pref) }">{{ pref }}</span>
        </label>
      </div>
    </div>
    <p class="save-msg" :class="{ 'save-msg-error': isSaveMsgError }" v-if="saveMsg">{{ saveMsg }}</p>
  </div>
</template>

<script setup>
const props = defineProps({
  expiryDays: Number,
  selectedDietary: Array,
  dietaryOptions: Array,
  isEditing: Boolean,
  saveMsg: String,
  isSaveMsgError: Boolean,
});

const emit = defineEmits(['update:expiryDays', 'update:selectedDietary']);

const blockInvalidExpiryKeys = (e) => {
  const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'];
  if (!allowed.includes(e.key) && !/^\d$/.test(e.key)) e.preventDefault();
};

const toggleDietary = (pref) => {
  const updated = props.selectedDietary.includes(pref)
    ? props.selectedDietary.filter(p => p !== pref)
    : [...props.selectedDietary, pref];
  emit('update:selectedDietary', updated);
};
</script>

<style lang="scss" scoped>
@use "sass:color";

.settings-section {
  flex: 1;
  background-color: $tan;
  border-radius: 20px;
  padding: 1.75rem 2rem;
}

.section-title {
  color: $brown;
  font-weight: bold;
  font-size: 1.2rem;
  margin-bottom: 1rem;
}

.label-input-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  margin-bottom: 1rem;
}

.label-input-wrap label {
  font-size: 1rem;
  font-weight: 600;
  color: $brown;
}

.label-input-wrap input {
  height: 2.4em;
  font-size: 1rem;
  border-radius: 25px;
  border: solid 1px $dark-grey;
  padding: 0 0.8rem;
  background-color: $white;
}

.label-input-wrap input:disabled {
  background-color: $white;
  color: $dark-grey;
}

.label-input-wrap input:hover {
  box-shadow: 0.1em 0.1em $dark-grey;
}

.dietary-section {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.dietary-heading {
  font-size: 1rem;
  font-weight: 600;
  color: $brown;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 1rem;
  color: $clay;
}

.checkbox-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  accent-color: $green;
  cursor: pointer;
}

.checkbox-label span.checked {
  font-weight: 600;
  color: color.adjust($gusto-green, $lightness: -5%);
}

.save-msg {
  color: $gusto-green;
  font-weight: 600;
  font-size: 0.95rem;
  margin: 0.5rem 0 0 0;
  &.save-msg-error {
    color: $red;
  }
}
</style>
