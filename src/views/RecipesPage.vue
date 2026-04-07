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

            <div class="col-4 text-right p-3">
              {{ recipe.displayIngredients.join(', ') }}
              <span v-if="recipe.fullData.ingredients.length > 5" class="text-muted">...</span>
            </div>
            <div class="col-1 text-end">
              <button class="btn btn-link p-0" @click="selectRecipe(recipe)">
                <i class="bi bi-chevron-right fs-4 text-dark fw-bold"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="col-lg-4 mt-lg-5 pt-lg-5 ingredient-wrapper">
        <div class="filter-card ingredient-box p-4 mt-4 mb-4 rounded-4 shadow-sm">
          <h5 class="fw-bold mb-3">Ingredient(s)</h5>
           <SearchBar
            v-model="ingredientSearch"
            :items="pantryItems"
            dropdown
            @selected="addIngredient"
          />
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

        <button class="btn btn-carrot mt-1" @click="handleRecipeSearch">
          Search Recipe!
        </button>
      </div>
    </div>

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
// Firebase imports
import { db } from '../firebase';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, doc, getDoc } from 'firebase/firestore';
// components
import PageTitle from '@/components/PageTitle.vue';
import SearchBar from '@/components/SearchBar.vue';
import DropdownCheckbox from '@/components/DropdownCheckbox.vue';
import RecipeDetails from '@/components/TheRecipeDetails.vue';
import DownloadPdf from '@/components/TheDownloadPdf.vue';

// Dummy json for testing / dev
import dummyRawData from '@/assets/dummy_raw_data.json';

const router = useRouter();
const auth = getAuth();

// Data state
const pantryItems = ref([]);          // total inventory list
const selectedIngredients = ref([]);  // ingredients chosen by user
const recipes = ref([]);              // list of recipes returned
const activeRecipe = ref(null);       // holds recipe json parse into Details modal
const showDownload = ref(false);      // toggles visibility of Download modal
const ingredientSearch = ref('');     // ingredients searched by user

// Filters State
const selectedCuisines = ref([]);
const selectedDietary = ref([]);
const selectedTime = ref([]);

// Filter Options
const cuisines = ['Chinese', 'French', 'Malaysian', 'Mediterranean', 'Mexican', 'Indian', 'Italian', 'Japanese', 'Thai', 'Vietnamese'];
// If this list is updated, it must also be updated in SettingsPage.vue
const dietary = ['Halal', 'Vegetarian', 'Vegan', 'No Gluten', 'No Nuts', 'No Dairy', 'No Shellfish', 'No Soy'];
const times = ['0–15', '15–30', '30–45', '45–60', '>60'];

// Lifecycle Hook sets up a listener; collects user profile info and aggregates pantry batches into a single total per ItemName
onMounted(() => {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      try {
        //const profileRef = doc(db, 'users', user.uid, 'profile', 'data');
        //const profileSnap = await getDoc(profileRef);
        const profileRef = doc(db, 'users', user.uid);
        const profileSnap = await getDoc(profileRef);

        if(profileSnap.exists()) {
          const profileData = profileSnap.data()
          if (profileData.dietaryPrefs) {
            selectedDietary.value = profileData.dietaryPrefs;
          }
        }
      } catch (error) {
        console.error("Error fetching user profile preferences: ", error)
      }

      const pantryCollection = collection(db, `users/${user.uid}/pantryItems`);

      onSnapshot(pantryCollection, (snapshot) => {
        const rawItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const grouped = {};

        rawItems.forEach(item => {
          const name = item.itemName || "Unknown";
          const unit = item.unit || "pc";
          const key = `${name.toLowerCase()}_${unit.toLowerCase()}`;

          if (!grouped[key]) {
            grouped[key] = { 
              name: name, 
              totalQty: 0, 
              unit: unit 
            };
          }
          grouped[key].totalQty += parseInt(item.quantity || 0);
        });

        // Convert the object back to an array for the SearchBar
        pantryItems.value = Object.values(grouped).map(item => ({
          name: item.name,
          qty: `${item.totalQty} ${item.unit}`
        }));
      });
    }
  });
});

// Adds an ingredient from the search bar to the selectedIngredients list
const addIngredient = (item) => {
  const isDuplicate = selectedIngredients.value.find(
    i => i.name === item.name && i.qty === item.qty
  );
  if (!isDuplicate) {
    selectedIngredients.value.push(item);
  } else {
    window.alert(`${item.name} (${item.qty}) is already in your search list.`);
  }
};

// Resets all modal visibility to false
const closeAllModals = () => {
  activeRecipe.value = null;
  showDownload.value = false;
};

// Navigates user to MyPantry after confirming to cook
const goToPantrySync = (recipe) => {
  console.log("Redirecting to Remove Items for recipe:", recipe.name);
  // later push to deleting items (not settled on this design)
  closeAllModals();
  router.push({ 
    name: 'pantry', 
    query: { 
      showRemoveModal: 'true',
      recipeData: JSON.stringify(recipe)
    } 
  });
};

// If either recipeDetail or downloadPDF active, disable scroll
watch(
  [activeRecipe, showDownload], 
  ([newActive, newDownload]) => {
    if (newActive || newDownload) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, 
  { immediate: true }
);

// Maps our dietary labels to Spoonacular's diet and intolerances params
const dietaryToDiet = { 'Vegetarian': 'vegetarian', 'Vegan': 'vegan' };
const dietaryToIntolerance = {
  'No Gluten':   'gluten',
  'No Dairy':    'dairy',
  'No Nuts':     'tree nut',
  'No Shellfish':'shellfish',
  'No Soy':      'soy'
};
// Maps our time range strings to Spoonacular's maxReadyTime (minutes)
const timeToMaxMinutes = { '0–15': 15, '15–30': 30, '30–45': 45, '45–60': 60 };

// Builds params, calls Spoonacular, parses, and caches results into recipes
const handleRecipeSearch = async () => {
  try {
    // this is a temporary tool to enable testing without api calls
    let rawResults = [];

    if (import.meta.env.VITE_USE_DUMMY_DATA === 'true') {
      console.log("DEBUG [RecipesPage]: Using dummy data from assets.");
      rawResults = dummyRawData.results;
    } else {
      // Call Spoonacular
      const params = new URLSearchParams();
      params.append('apiKey', import.meta.env.SPOONACULAR_API_KEY);
      params.append('number', '5');
      params.append('addRecipeInformation', 'true');
      params.append('fillIngredients', 'true');
      params.append('instructionsRequired', 'true');

      // Ingredients selected from pantry via SearchBar
      if (selectedIngredients.value.length > 0) {
        params.append('includeIngredients', selectedIngredients.value.map(i => i.name).join(','));
      }

      // Cuisines (Spoonacular accepts comma-separated values matching our labels exactly)
      if (selectedCuisines.value.length > 0) {
        params.append('cuisine', selectedCuisines.value.join(','));
      }

      // Dietary — split into diet param (vegetarian/vegan) and intolerances param (everything else)
      // Halal is not supported by Spoonacular and is silently skipped
      const dietValues = selectedDietary.value.map(d => dietaryToDiet[d]).filter(Boolean);
      if (dietValues.length > 0) {
        // Vegan is more restrictive than vegetarian — prefer it if both selected
        params.append('diet', dietValues.includes('vegan') ? 'vegan' : dietValues[0]);
      }
      const intoleranceValues = selectedDietary.value.map(d => dietaryToIntolerance[d]).filter(Boolean);
      if (intoleranceValues.length > 0) {
        params.append('intolerances', intoleranceValues.join(','));
      }

      // Time — selectedTime is single-select, so take index 0; '>60' has no maxReadyTime limit
      if (selectedTime.value.length > 0 && timeToMaxMinutes[selectedTime.value[0]]) {
        params.append('maxReadyTime', timeToMaxMinutes[selectedTime.value[0]]);
      }

      const endpoint = `https://api.spoonacular.com/recipes/complexSearch?${params.toString()}`;
      const response = await fetch(endpoint);
      const rawData = await response.json();
      const rawResults = rawData.results || [];
    }

    // Parse and cache each recipe
    recipes.value = rawResults.map(raw => {
      const fullParsed = parseSpoonacularResponse(raw);
      return {
        id: raw.id,
        name: fullParsed.name,
        time: fullParsed.time_mins,
        displayIngredients: fullParsed.ingredients.slice(0, 5).map(i => i.name),
        fullData: fullParsed
      };
    });

    console.log(`DEBUG [RecipesPage]: Cached ${recipes.value.length} recipes.`);
  } catch (error) {
    console.error("Error fetching recipe details:", error);
  }
};

// Set active recipe using cached recipe data 
const selectRecipe = (recipe) => {
  activeRecipe.value = recipe.fullData;
  console.log("DEBUG [RecipesPage]: Recipe Details opened for:", activeRecipe.value.name);
};

// transform spoonacular API response to a simpler format for downstream modals
const parseSpoonacularResponse = (recipe) => {
  if (!recipe) return null;

  return {
    name: recipe.title || "Untitled Recipe",

    cuisine: recipe.cuisines?.length > 0 
      ? recipe.cuisines.join(', ') 
      : "Fusion / International",

    time_mins: recipe.readyInMinutes || 0,
    
    ingredients: (recipe.extendedIngredients || []).map(ing => ({
      name: ing.name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      amount: ing.measures?.metric?.amount || ing.amount,
      unit: ing.measures?.metric?.unitShort || ing.unit || 'pc'
    })),

    steps: recipe.analyzedInstructions?.[0]?.steps?.map(s => s.step) || []
  };
};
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

.ingredient-wrapper {
  padding-top: 0 !important;
}

.ingredient-box {
  background-color: $green;
  color: $brown;
}

@media (min-width: 992px) {
  .ingredient-wrapper {
    padding-top: 3.75em !important;
  }
}

.btn-carrot {
  background-image: url('@/assets/carrot_btn.png');
  background-size: 100% 100%;
  // background-repeat: no-repeat;
  // background-position: center;
  // background-color: transparent;
  width: 100%;
  height: 100px;
  color: $brown;
  font-weight: bold;
  font-size: 1.3em;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 0.5em;
  padding-right: 2.5em;
  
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
  background-attachment: fixed; 
}
</style>