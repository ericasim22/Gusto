<template>
  <div class="recipes-page-wrapper p-4 p-lg-5">
    <div class="row g-4">
      <div class="col-lg-8">
        <PageTitle>Recipes</PageTitle>
        <div class="recipe-box p-4 rounded-4 shadow-sm">
          <div class="row mb-3 fw-bold text-muted px-3">
            <div class="col-4">Recipe</div>
            <div class="col-3 text-center">Time (mins)</div>
            <div class="col-4">Key Ingredients</div>
            <div class="col-1"></div>
          </div>

          <div v-for="recipe in recipes" :key="recipe.id" class="recipe-card mb-3 p-4 rounded-3 shadow-sm d-flex align-items-center">
            <div class="col-4 fw-bold">{{ recipe.name }}</div>
            <div class="col-3 text-center">{{ recipe.time }}</div>
            <div class="col-4 text-right p-3">{{ recipe.ingredients.join(', ') }}</div>
            <div class="col-1 text-end">
              <button class="btn btn-link p-0" @click="activeRecipe = recipe">
                <i class="bi bi-chevron-right fs-4 text-dark fw-bold"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="col-lg-4">
        <div class="filter-card ingredient-box p-4 mb-4 rounded-4 shadow-sm">
          <h5 class="fw-bold mb-3">Ingredient(s)</h5>
          <SearchBar @selected="addIngredient" />
          <ul class="list-unstyled mt-3 mb-1 overflow-auto" style="max-height: 200px;">
            <li v-for="(ing, index) in selectedIngredients" :key="index" class="d-flex justify-content-between mb-2">
              <span>• {{ ing.name }}</span>
              <span class="text-muted fw-500">{{ ing.qty }}</span>
            </li>
          </ul>
        </div>

        <DropdownCheckbox title="Cuisine(s)" :options="cuisines" v-model="selectedCuisines" />
        <DropdownCheckbox title="Dietary Restriction(s)" :options="dietary" v-model="selectedDietary" />
        <DropdownCheckbox title="Time (mins)" :options="times" v-model="selectedTime" :is-single="true" />

        <button class="btn btn-carrot w-100 mt-1" @click="simulateSearch">
          Search Recipe!
        </button>
      </div>
    </div>

    <RecipeDetails v-if="activeRecipe" :recipe="activeRecipe" @close="activeRecipe = null" />
  </div>
  <div class="recipes-page-wrapper p-4 p-lg-5">
    <RecipeDetails 
      v-if="activeRecipe && !showDownload" 
      :recipe="activeRecipe" 
      @close="activeRecipe = null" 
      @next="showDownload = true" 
    />

    <DownloadPdf 
      v-if="showDownload" 
      :recipe="activeRecipe" 
      @close="closeAllModals"
      @back="showDownload = false"
      @confirm-cook="goToPantrySync"
    />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import PageTitle from '@/components/PageTitle.vue';
import SearchBar from '@/components/SearchBar.vue';
import DropdownCheckbox from '@/components/DropdownCheckbox.vue';
import RecipeDetails from '@/components/TheRecipeDetails.vue';
import DownloadPdf from '@/components/TheDownloadPdf.vue';

// State
const router = useRouter();
const selectedIngredients = ref([]);
const recipes = ref([]);
const activeRecipe = ref(null);
const showDownload = ref(false);

// Filters State
const selectedCuisines = ref([]);
const selectedDietary = ref([]);
const selectedTime = ref([]);

// Filter Options
// should be auto-filled from user preferences
const cuisines = ['Chinese', 'French', 'Malaysian', 'Mediterranean', 'Mexican', 'Indian', 'Italian', 'Japanese', 'Thai', 'Vietnamese'];
const dietary = ['Halal', 'Vegetarian', 'Vegan', 'No Gluten', 'No Nuts', 'No Dairy', 'No Shellfish', 'No Soy'];
const times = ['0–15', '15–30', '30–45', '45–60', '60-90', '90-120'];

const addIngredient = (item) => {
  if (!selectedIngredients.value.find(i => i.name === item.name)) {
    selectedIngredients.value.push(item);
  }
};

// dummy recipe data should be replaced with spoonacular json parsing
const simulateSearch = () => {
  recipes.value = [
    { id: 1, name: 'Tomato Egg Rice', time: '15-30', ingredients: ['Egg', 'Tomato', 'Rice'] },
    { id: 2, name: 'Shakshuka', time: '15-30', ingredients: ['Egg', 'Tomato', 'Onion'] },
    { id: 3, name: 'Breakfast Sandwich', time: '0-15', ingredients: ['Egg', 'Tomato', 'Bread'] }
  ];
};

const closeAllModals = () => {
  activeRecipe.value = null;
  showDownload.value = false;
};

const goToPantrySync = (recipe) => {
  console.log("Redirecting to Remove Items for recipe:", recipe.name);
  // later push to deleting items (not settled on this design)
  closeAllModals();
  router.push({ 
    name: 'pantry', 
    query: { 
      msg: `Successfully cooked ${recipe.name}!`,
      type: 'success'
    } 
  });
};

watch(
  [activeRecipe, showDownload], 
  ([newActive, newDownload]) => {
    // If either recipeDetail or downloadPDF active, disable scroll
    if (newActive || newDownload) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, 
  { immediate: true }
);
</script>

<style lang="scss" scoped>
.display-4 {
  color: $clay
}
.col-4, .col-3 {
  color: $brown
}
.recipe-box { 
  background-color: $tan;
}
.recipe-card {
  background-color: $light-beige;
}
.ingredient-box {
  background-color: $green;
  color: $brown;
}

.btn-carrot {
  background-image: url('@/assets/carrot_btn.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  background-color: transparent;
  height: 100px;
  color: $brown;
  font-weight: bold;
  font-size: 1.3rem;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 0.5em;
  padding-right: 2em;
  
  &:hover {
    filter: brightness(95%);
    transform: scale(1.02);
    transition: all 0.2s ease-in-out;
  }
  
  &:active {
    transform: scale(0.98);
  }
}

.recipes-page-wrapper {
  min-height: 100vh;
  width: 100%;
  position: relative;
  overflow: hidden;
  background-image: url('@/assets/towel_bg.png');
  background-repeat: no-repeat;
  background-position: right center;
  background-size: auto 100%;
  background-attachment: local; 
}
</style>