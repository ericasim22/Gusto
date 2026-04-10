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
  border-radius: 1.5em;
  padding: 1.75em 2em;
}

.section-title {
  color: $brown;
  font-weight: bold;
  font-size: 1.2em;
  margin-bottom: 1em;
}

.label-input-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.3em;
  margin-bottom: 1em;

  label {
    font-size: 1em;
    font-weight: 600;
    color: $brown;
  }

  input {
    height: 2.4em;
    font-size: 1em;
    border-radius: 1.5em;
    border: 1px solid $dark-grey;
    padding: 0 0.8em;
    background-color: $white;
    outline: none;

    &:hover {
      box-shadow: 0.1em 0.1em $dark-grey;
    }

    &:disabled {
      background-color: $white;
      color: $dark-grey;
    }
  }
}

.dietary-section {
  display: flex;
  flex-direction: column;
  gap: 0.5em;
}

.dietary-heading {
  font-size: 1em;
  font-weight: 600;
  color: $brown;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5em;
  font-size: 1em;
  color: $clay;

  input[type="checkbox"] {
    width: 18px;
    height: 18px;
    accent-color: $green;
  }

  span.checked {
    font-weight: 600;
    color: color.adjust($gusto-green, $lightness: -5%);
  }
}

.save-msg {
  color: $gusto-green;
  font-weight: 600;
  font-size: 0.95em;
  margin: 0.5em 0 0 0;
  &.save-msg-error {
    color: $red;
  }
}
</style>
