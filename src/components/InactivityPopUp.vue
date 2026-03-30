<template>
  <div class="popup-overlay">
    <div class="popup-box">
      <h2 class="popup-title">Session Timeout Warning</h2>
      <p class="popup-text">
        You have been inactive. Your session will close in <strong>{{ countdown }} minute(s)</strong>.
      </p>
      <p class="popup-hint">Move your mouse or press any key to stay logged in.</p>
    </div>
  </div>
</template>

<script>
export default {
    name:"InactivityPopUp",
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
  background-color: $black;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.popup-box {
  background-color: $white;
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


.popup-hint {
  margin-top: 1rem;
  font-size: 0.9rem;
  color: $darker-grey;
}


</style>

