<template>
    <button class="scan-btn" @click="$emit('scan')" :disabled="disabled">
        <svg class="camera-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
          <circle cx="12" cy="13" r="4"></circle>
        </svg>
        <span v-if="disabled">
          Scanning<span class="dots"><span>.</span><span>.</span><span>.</span></span>
        </span>
        <span v-else>Scan Receipt</span>
      </button>
</template>

<script>
export default {
    name: "ScanReceiptButton",
    emits: ['scan'],
    props: ['disabled']
}
</script>

<style lang="scss" scoped>
@use "sass:color";
.scan-btn {
  display: flex;
  align-items: center;
  background-color: $light-blue;
  color: $black;
  font-size: 1em;
  font-weight: bold;
  border: none;
  border-radius: 1.5em;
  padding: 0.75em 1.5em;
  gap: 0.5em;
  cursor: pointer;
  transition: background-color 0.2s ease-in-out;
  
  &:hover:not(:disabled) { background-color: color.adjust($light-blue, $lightness: -10%); }

  &:disabled {
    cursor: not-allowed;
  }
}

.camera-icon {
  width: 1.25em;
  height: 1.25em;;
}

.dots {
  display: inline-flex;

  span {
    animation: blink 1.2s infinite;
    
    &:nth-child(1) { animation-delay: 0s; }
    &:nth-child(2) { animation-delay: 0.2s; }
    &:nth-child(3) { animation-delay: 0.4s; }
  }
}

@keyframes blink {
  0%, 80%, 100% { opacity: 0; }
  40%           { opacity: 1; }
}
</style>