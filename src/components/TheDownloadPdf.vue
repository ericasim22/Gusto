<template>
  <div class="modal-overlay d-flex justify-content-center align-items-center" @click.self="$emit('close')">
    <div class="download-modal bg-white p-5 rounded-4 shadow-lg position-relative text-center">
      <button 
        type="button" 
        class="btn-close position-absolute top-0 end-0 m-4" 
        aria-label="Back" 
        @click="$emit('back')"
      ></button>
      
      <h2 class="recipe-title fw-bold mb-4">{{ recipe.name }}</h2>
      <hr class="mb-5 custom-hr">
      
      <button 
        class="btn btn-download w-100 py-3 mb-4 rounded-pill shadow-sm fw-bold" 
        :disabled="isDownloading"
        @click="downloadPdf"
      >
        {{ isDownloading ? 'Downloading...' : 'Download Recipe as PDF' }}
      </button>

      <button class="btn btn-cook w-100 py-3 rounded-pill shadow-sm fw-bold" @click="handleCook">
        Cook Recipe
      </button>
    </div>

    <Transition name="toast">
      <div v-if="showToast" class="rect-toast shadow-lg">
        <div class="toast-header" :class="{ 'bg-downloading': isDownloading }">
          <div class="header-left">
            <span class="party-icon">{{ isDownloading ? '📄' : '🎉' }}</span>
            <strong>{{ isDownloading ? 'Downloading...' : 'Success!' }}</strong>
          </div>
          <button type="button" class="btn-close" @click="showToast = false"></button>
        </div>
        
        <div class="toast-body">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <p>{{ downloadStatus }}</p>
            <div v-if="isDownloading" class="spinner-border spinner-border-sm text-secondary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
          </div>
          
          <div v-if="isDownloading" class="progress" style="height: 8px;">
            <div 
              class="progress-bar progress-bar-striped progress-bar-animated bg-success" 
              role="progressbar" 
              :style="{ width: progress + '%' }"
            ></div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  recipe: Object
});

const emit = defineEmits(['close', 'back', 'confirm-cook']);

const showToast = ref(false);
const isDownloading = ref(false);
const progress = ref(0);
const downloadStatus = ref('');

const downloadPdf = () => {
  showToast.value = true;
  isDownloading.value = true;
  progress.value = 0;
  downloadStatus.value = `Generating ${props.recipe.name} PDF...`;

  const interval = setInterval(() => {
    progress.value += 20;
    if (progress.value >= 100) {
      clearInterval(interval);
      isDownloading.value = false;
      downloadStatus.value = 'Download successful!';
      
      setTimeout(() => { showToast.value = false; }, 3000);
    }
  }, 400);
};

const handleCook = () => {
  emit('confirm-cook', props.recipe);
};
</script>

<style lang="scss" scoped>
@use "sass:color";

.modal-overlay {
  position: fixed;
  top: 0; left: 0;
  width: 100vw; height: 100vh;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(2px);
  z-index: 2100;
}

.download-modal {
  width: 90%;
  max-width: 600px;
  border: 4px solid $brown;
}

.recipe-title {
    color: $brown;
    font-size: 2.5rem;
}
.custom-hr {
    border: 2px solid $brown;
    opacity: 1;
    width: 100%;
    margin: 0 auto;
}

.btn-download {
  background-color: $orange;
  color: $brown;
  font-size: 1.5rem;
  border: none;
  transition: background-color 0.2s;
  
  &:disabled {
    background-color: $dark-grey;
    color: $black;
    opacity: 0.8;
    cursor: not-allowed;
  }

  &:hover:not(:disabled) {
    background-color: color.adjust($orange, $lightness: -10%);
  }
}

.btn-cook {
  background-color: $green;
  color: $brown;
  font-size: 1.5rem;
  border: none;
  transition: background-color 0.2s;

  &:hover { background-color: color.adjust($green, $lightness: -10%); }
  &:active { background-color: $light-green; }
}

/* Custom Toast */
.rect-toast {
  position: fixed;
  bottom: 30px;
  right: 30px;
  background-color: $white; 
  color: $black;
  width: 350px;
  border-radius: 12px;
  z-index: 4000;
  border: 2px solid $brown;
  overflow: hidden;

  .toast-header {
    background-color: $green;
    padding: 0.5rem 1rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba(0,0,0,0.05);

    &.bg-downloading {
      background-color: $brown;
      strong { color: $white; }
      .btn-close { filter: invert(1); }
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    strong {
      font-weight: 700;
      font-size: 1rem;
      color: $brown;
    }
  }

  .toast-body {
    padding: 1rem;
    text-align: left;
    
    p {
      margin: 0;
      font-size: 1rem;
      line-height: 1.2;
      color: $black;
    }
  }

  .btn-close {
    background-size: 0.8rem;
    box-shadow: none;
    opacity: 0.6;
    transition: opacity 0.2s;
    &:hover { opacity: 1; }
  }
}

.progress-bar {
  transition: width 0.4s ease;
}

/* Toast transition */
.toast-enter-active, .toast-leave-active {
  transition: all 0.4s ease-out;
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(100px);
}
</style>