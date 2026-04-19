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

        <button class="btn btn-carrot mt-1" @click="handleRecipeSearch" :disabled="isLoading">
          <span v-if="isLoading">
            <span class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
            Finding recipes...
          </span>
          <span v-else>Search Recipe!</span>
        </button>
      </div>
    </div>

    <RecipeDetails 
      v-if="activeRecipe && !showDownload" 
      :recipe="activeRecipe" 
      @close="activeRecipe = null" 
      @next="showDownload = true" 
    />

    <MissingRecipeItems
      v-if="showMissingModal"
      :missing-items="missingIngredientsList"
      @close="showMissingModal = false"
      @cook-anyway="cookAnyway"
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
import MissingRecipeItems from '@/components/MissingRecipeItems.vue';

const router = useRouter();
const auth = getAuth();

// Data state
const pantryItems = ref([]);                // total inventory list
const selectedIngredients = ref([]);        // ingredients chosen by user
const recipes = ref([]);                    // list of recipes returned
const activeRecipe = ref(null);             // holds recipe json parse into Details modal
const showDownload = ref(false);            // toggles visibility of Download modal
const ingredientSearch = ref('');           // ingredients searched by user
const structuredPantry = ref([]);           // pantry used for exact stock matching
const showMissingModal = ref(false);        // toggles visibility of missing ingredients warning
const missingIngredientsList = ref([]);     // list of ingredients missing / insufficient
const availableIngredientsList = ref([]);   // list of ingredient in stock
const pendingRecipe = ref(null);            // temporarily hold recipe data while checking pantry stock
const isLoading = ref(false);               // toggles spinner visibility during API call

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

        structuredPantry.value = Object.values(grouped);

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

const proceedToPantrySync = (recipePayload) => {
  closeAllModals();
  showMissingModal.value = false;

  const recipe = JSON.parse(JSON.stringify(recipePayload));
  router.push({ 
    name: 'pantry', 
    query: { showRemoveModal: 'true' },
    state: { recipeData: recipe }
  });
};

const isFuzzyMatch = (name1, name2) => {
  if (!name1 || !name2) return false;
  
  const n1 = name1.toLowerCase().trim();
  const n2 = name2.toLowerCase().trim();

  if (n1 === n2) return true;
  
  if (n1 + 's' === n2 || n2 + 's' === n1) return true;
  
  if (n1 + 'es' === n2 || n2 + 'es' === n1) return true;
  
  if (n1.replace(/ies$/, 'y') === n2 || n2.replace(/ies$/, 'y') === n1) return true;

  return false;
};

const goToPantrySync = (recipe) => {
  missingIngredientsList.value = [];
  availableIngredientsList.value = [];
  pendingRecipe.value = recipe;

  // Check each required ingredient against the pantry
  recipe.ingredients.forEach(reqIng => {
    const nameMatches = structuredPantry.value.filter(
      p => isFuzzyMatch(p.name, reqIng.name)
    );

    if (nameMatches.length === 0) {
      // Item not in pantry
      missingIngredientsList.value.push({
        name: reqIng.name,
        need: reqIng.amount,
        have: 0,
        unit: reqIng.unit
      });
    } else {
      // Item exists
      const exactMatch = nameMatches.find(
        p => (p.unit || '').toLowerCase() === (reqIng.unit || '').toLowerCase()
      );

      if (exactMatch) {
        // Have the exact unit, check if we have enough quantity
        if (exactMatch.totalQty >= reqIng.amount) {
          availableIngredientsList.value.push(reqIng);
        } else {
          missingIngredientsList.value.push({
            name: reqIng.name,
            need: reqIng.amount,
            have: exactMatch.totalQty,
            unit: reqIng.unit
          });

          if (exactMatch.totalQty > 0) {
            // Cap partial stock for the deduction modal
            availableIngredientsList.value.push({ ...reqIng, amount: exactMatch.totalQty });
          }
        }
      } else {
        // Unit Mismatch (Name exists, but units differ)
        availableIngredientsList.value.push(reqIng);
      }
    }
  });

  if (missingIngredientsList.value.length > 0) {
    closeAllModals(); 
    showMissingModal.value = true;
  } else {
    proceedToPantrySync(recipe);
  }
};

const cookAnyway = () => {
  const modifiedRecipe = {
    ...pendingRecipe.value,
    ingredients: availableIngredientsList.value
  };
  proceedToPantrySync(modifiedRecipe);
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

// Builds a prompt, calls OpenAI, parses JSON, and caches results into recipes
const handleRecipeSearch = async () => {
  isLoading.value = true;
  try {
    // Build prompt
    const ingredientList = selectedIngredients.value.length > 0
      ? selectedIngredients.value.map(i => `${i.name} (${i.qty})`).join(', ')
      : 'any ingredients';

    const cuisineList = selectedCuisines.value.length > 0
      ? selectedCuisines.value.join(', ')
      : 'any cuisine';

    const dietaryList = selectedDietary.value.length > 0
      ? selectedDietary.value.join(', ')
      : 'no restrictions';

    const timeConstraint = selectedTime.value.length > 0
      ? `ready in ${selectedTime.value[0]} minutes`
      : 'any cook time';

    const prompt = `You are a professional chef and recipe writer. Generate exactly 3 recipes based on the criteria below.

      CRITERIA:
      - Ingredients available: ${ingredientList}
      - Cuisine(s): ${cuisineList}
      - Dietary requirements: ${dietaryList}
      - Time constraint: ${timeConstraint}

      DIETARY REQUIREMENTS — CRITICAL:
      The dietary requirements above are hard constraints. Before returning each recipe, verify every single ingredient against them.
      Examples of violations to avoid:
      - "No Dairy" means zero butter, cream, milk, cheese, yoghurt, ghee, or any dairy derivative in any quantity.
      - "Vegan" means no meat, fish, eggs, honey, or any animal product whatsoever.
      - "No Gluten" means no wheat, flour, soy sauce (use tamari), pasta, bread, or any gluten-containing ingredient.
      - "Halal" means no pork, no alcohol including wine, beer, mirin, or sake used in cooking, and no non-halal meat.
      If a traditional version of a dish cannot be made without violating a dietary requirement, suggest a completely different dish instead. Do not suggest the dish and silently omit or substitute the offending ingredient without saying so.

      INGREDIENT RATIOS:
      Use quantities a professional chef would actually write in a published recipe for 4 servings.
      Cross-check that no single seasoning or spice dominates the total ingredient weight.

      STEPS:
      Each step must be a complete, specific instruction. For example:
      - Too vague: "Cook the onions."
      - Good: "Heat 2 tbsp oil in a heavy-bottomed pan over medium heat. Add the sliced onions and cook for 8–10 minutes, stirring occasionally, until softened and golden at the edges."

      Aim for 8–12 steps per recipe. Include exact temperatures, timing, and sensory cues throughout.

      Return ONLY a valid JSON array with no explanation, no markdown, no backticks. Each recipe must follow this exact format:
      [
        {
          "name": "Recipe Name",
          "cuisine": "Cuisine Type",
          "time_mins": 30,
          "ingredients": [
            { "name": "Ingredient Name", "amount": 100, "unit": "g" }
          ],
          "steps": [
            "Step 1 description.",
            "Step 2 description."
          ]
        }
      ]

      Rules:
      - "unit" must be a standard cooking unit (g, ml, pc, tbsp, tsp, cup)
      - "amount" must be a number
      - "time_mins" must be a number
      - 
      - Return exactly 3 recipes`;

    const recipeSchema = {
      type: 'object',
      properties: {
        recipes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name:      { type: 'string' },
              cuisine:   { type: 'string', enum: cuisines },
              time_mins: { type: 'number' },
              ingredients: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name:   { type: 'string' },
                    amount: { type: 'number' },
                    unit:   { type: 'string', enum: ['g', 'ml', 'pc', 'tbsp', 'tsp', 'cup'] }
                  },
                  required: ['name', 'amount', 'unit'],
                  additionalProperties: false
                }
              },
              steps: {
                type: 'array',
                items: { type: 'string' }
              }
            },
            required: ['name', 'cuisine', 'time_mins', 'ingredients', 'steps'],
            additionalProperties: false
          }
        }
      },
      required: ['recipes'],
      additionalProperties: false
    };

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'recipes_response',
            strict: true,
            schema: recipeSchema
          }
        }
      })
    });

    const data = await response.json();
    const parsedRecipes = JSON.parse(data.choices[0].message.content).recipes;

    recipes.value = parsedRecipes.map((r, index) => ({
      id: index,
      name: r.name,
      time: r.time_mins,
      displayIngredients: r.ingredients.slice(0, 5).map(i => i.name),
      fullData: r
    }));

    console.log(`DEBUG [RecipesPage]: Got ${recipes.value.length} recipes from OpenAI (structured output).`);
  } catch (error) {
    console.error("Error fetching recipes from OpenAI:", error);
  } finally {
    isLoading.value = false;
  }
};

// Set active recipe using cached recipe data
const selectRecipe = (recipe) => {
  activeRecipe.value = recipe.fullData;
  console.log("DEBUG [RecipesPage]: Recipe Details opened for:", activeRecipe.value.name);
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