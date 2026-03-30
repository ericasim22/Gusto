<template>
  <div class="popup-overlay">
    <div class="popup-box">
      <h2 class="popup-title">Session Timeout Warning</h2>
      <p class="popup-text">
        You have been inactive. Your session will close in <strong>{{ countdown }} minute{{ countdown === 1 ? '' : 's' }}</strong>.
      </p>
      <p class="popup-hint">Move your mouse or press any key to stay logged in.</p>
    </div>
  </div>
</template>

<script>
export default {
    name:"InactivityPopup",
    props:{
        countdown: Number
    }
}
</script>

<style scoped lang="scss">
.popup-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.popup-box {
  background-color: $tan;
  padding: 2rem;
  border-radius: 16px;
  width: 400px;
  max-width: 90%;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  border: 3px solid $clay;
}

.popup-title {
  margin-bottom: 1rem;
  font-size: 1.4rem;
  font-weight: bold;
  color: $clay;
}

.popup-text {
  margin-bottom: 0.75rem;
  font-size: 1rem;
  color: $brown;
}

.popup-hint {
  font-size: 0.85rem;
  color: $terracotta;
  font-style: italic;
}
</style>


<style scoped lang="scss">
.popup-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: $black;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.popup-box {
  background-color: white;
  padding: 2rem;
  border-radius: 16px;
  width: 400px;
  max-width: 90%;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.popup-title {
  margin-bottom: 1rem;
  font-size: 1.4rem;
  font-weight: bold;
}

.popup-text {
  margin-bottom: 1.5rem;
  font-size: 1rem;
}

.popup-buttons {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.stay-btn,
.logout-btn {
  padding: 0.7rem 1.2rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
}

.stay-btn {
  background-color: #4caf50;
  color: $white;
}

.logout-btn {
  background-color: #d9534f;
  color: $white;
}
</style>

