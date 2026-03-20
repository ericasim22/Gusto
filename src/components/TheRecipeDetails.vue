<template>
  <div class="modal-overlay d-flex justify-content-center align-items-center" @click.self="$emit('close')">
    <div class="recipe-modal bg-white p-5 rounded-4 shadow-lg position-relative">
      <button 
        type="button" 
        class="btn-close position-absolute top-0 end-0 m-4" 
        @click="$emit('close')" 
        aria-label="Close"
      ></button>
      
      <h2 class="recipe-title fw-bold border-bottom-1 pb-3 mb-4">{{ recipe.name }}</h2>
      
      <div class="modal-scroll-area overflow-auto pe-3" style="max-height: 55vh;">
        <div class="recipe-meta mb-2">
          <p class="mb-1"><strong>Cuisine:</strong> Chinese</p>
          <p><strong>Time (mins):</strong> {{ recipe.time }}</p>
        </div>

        <h5 class="fw-bold mt-2 mb-3">Ingredients:</h5>
        <ul class="ingredient-list">
          <li v-for="i in 8" :key="i" class="mb-2">3 PC Tomatoes</li>
        </ul>

        <h5 class="fw-bold mt-4 mb-3">Steps:</h5>
        <ol class="steps-list">
          <li class="mb-2">Heat oil in a wok or large pan over medium-high heat. Pour in the beaten eggs and scramble until just set. Remove and set aside.</li>
          <li class="mb-2">Add 1 more tablespoon oil to the wok, turn up the heat to high, and add the tomatoes and scallions.</li>
          <li class="mb-2">Stir-fry for 1 minute, and then add 2 teaspoons sugar, 1/2 teaspoon salt (or to taste), and ¼ cup water. Add the cooked eggs.</li>
          <li class="mb-2">Mix everything together, cover the wok, and cook for 1-2 minutes, until the tomatoes are completely softened.</li>
          <li class="mb-2">Uncover, and continue to stir-fry over high heat until the sauce thickens to your liking. Serve with steamed rice.</li>
        </ol>
      </div>
      
      <div class="text-center mt-5">
        <button class="btn btn-next px-5 py-1 rounded-pill shadow-sm" @click="$emit('next')">
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  recipe: Object
});
defineEmits(['close']);
</script>

<style lang="scss" scoped>
@use "sass:color";

.modal-overlay {
  position: fixed;
  top: 0; left: 0;
  width: 100vw; height: 100vh;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(2px);
  z-index: 2000;
}

.recipe-modal {
  width: 90%;
  max-width: 850px;
  border: 4px solid $brown;
}

.modal-scroll-area {
  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-thumb {
    background: $brown;
    border-radius: 10px;
  }
}

.recipe-title {
  color: $brown;
  border-bottom: 3px solid;
  border-color: $brown;
}

.btn-close-custom {
  background: none;
  border: none;
  font-size: 3rem;
  font-weight: bold;
  color: $brown;
  top: 10px;
  right: 25px;
  line-height: 1;
}

.btn-next {
  background-color: $green;
  color: $black;
  border: none;
  font-size: 1.4rem;
  font-weight: bold;
  transition: background-color 0.3s ease, transform 0.2s ease;

  &:hover {
    background-color: color.adjust($green, $lightness: -10%);
    color: $black;
    cursor: pointer;
  }

  &:active {
    transform: scale(0.98);
    background-color: color.adjust($green, $lightness: -15%);
  }
}

.btn-close {
  filter: brightness(0.5);
  &:focus {
    box-shadow: none;
  }
}
</style>