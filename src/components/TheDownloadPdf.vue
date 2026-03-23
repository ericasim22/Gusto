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

    <div class="toast-container position-fixed bottom-0 end-0 p-3">
      <div v-if="showToast" class="toast show shadow border-0" role="alert">
        <div 
          class="toast-header text-white border-0" 
          :class="isDownloading ? 'bg-brown' : 'bg-green'"
        >
          <strong class="me-auto text-white">Download {{ recipe.name }}</strong>
          <button type="button" class="btn-close btn-close-white" @click="showToast = false"></button>
        </div>
        
        <div class="toast-body bg-white rounded-bottom">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span>{{ downloadStatus }}</span>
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
    </div>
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
  downloadStatus.value = 'Generating PDF...';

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
  if (confirm("Are you sure you want to cook this? This will update your Pantry inventory.")) {
    emit('confirm-cook', props.recipe);
  }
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
  &:hover { background-color: color.adjust($green, $lightness: -10%); }
}

/* Custom Toast */
.bg-brown {
    background-color: $brown !important;
}
.bg-green {
    background-color: $green !important;
}

.progress-bar {
  transition: width 0.4s ease;
}

.toast {
  border-radius: 12px;
  overflow: hidden;
}
</style>