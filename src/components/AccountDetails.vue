<template>
  <div class="settings-section">
    <h2 class="section-title">Account Details</h2>
    <div class="avatar-wrap">
      <div class="avatar">{{ avatarInitial }}</div>
    </div>
    <div class="label-input-wrap">
      <label>Email</label>
      <input type="text" :value="userEmail" disabled />
    </div>
    <!-- <a href="#" class="change-password-link" @click.prevent="$emit('change-password')">Change Password</a> -->
    <div class="change-password-wrap">
      <button class="change-password-btn" @click.prevent="$emit('change-password')">Change Password</button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  userEmail: String,
  avatarInitial: String,
});

defineEmits(['change-password']);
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

.avatar-wrap {
  display: flex;
  justify-content: center;
  margin: 0.5em 0 1em 0;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: $gusto-green;
  color: $true-white;
  font-size: 2em;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
}

.label-input-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.3em;
  margin-bottom: 1em;
}

.label-input-wrap label {
  font-size: 1em;
  font-weight: 600;
  color: $brown;
}

.label-input-wrap input {
  height: 2.4em;
  font-size: 1em;
  border-radius: 1.5em;
  border: solid 1px $dark-grey;
  padding: 0 0.8em;
  background-color: $white;
  color: $dark-grey;
}

.change-password-link {
  color: $blue;
  font-size: 0.9em;
  font-weight: 500;
  text-decoration: underline;
}

.change-password-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 2em;
}

.change-password-btn {
  background-color: $dark-grey;
  color: $black;
  border: none;
  border-radius: 10em;
  padding: 0.5em 1.5em;
  font-size: 1em;
  font-weight: bold;

  &:hover {
    filter: brightness(90%);
    transition: all 0.2s ease-in-out;
  }
}
</style>
