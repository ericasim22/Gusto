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

      <div class="col-lg-4 mt-lg-5 pt-lg-5">
        <div class="filter-card ingredient-box p-4 mt-4 mb-4 rounded-4 shadow-sm">
          <h5 class="fw-bold mb-3">Ingredient(s)</h5>
          <SearchBar :items="pantryItems" @selected="addIngredient" />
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

        <button class="btn btn-carrot w-100 mt-1" @click="handleRecipeSearch">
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

const router = useRouter();
const auth = getAuth();

// Data state
const pantryItems = ref([]);          // total inventory list
const selectedIngredients = ref([]);  // ingredients chosen by user
const recipes = ref([]);              // list of recipes returned
const activeRecipe = ref(null);       // holds recipe json parse into Details modal
const showDownload = ref(false);      // toggles visibility of Download modal

// PLACEHOLDER tomato egg rice response
const raw_tomato_egg_rice_data = {
  "results": [
    {
      "id": 101,
      "title": "Tomato Egg Rice",
      "readyInMinutes": 20,
      "cuisines": ["Chinese", "Asian"],
      "extendedIngredients": [
        {
          "name": "eggs",
          "amount": 3,
          "measures": { "metric": { "amount": 3, "unitShort": "pc" } }
        },
        {
          "name": "tomato",
          "amount": 2,
          "measures": { "metric": { "amount": 2, "unitShort": "pc" } }
        },
        {
          "name": "white rice",
          "amount": 1,
          "measures": { "metric": { "amount": 150, "unitShort": "g" } }
        },
        {
          "name": "scallions",
          "amount": 1,
          "measures": { "metric": { "amount": 1, "unitShort": "pc" } }
        }
      ],
      "analyzedInstructions": [
        {
          "steps": [
            { "number": 1, "step": "Cut the tomatoes into small wedges" },
            { "number": 2, "step": "Finely chop the scallions." },
            { "number": 3, "step": "Crack the eggs in a bowl with a pinch of salt and beat for a minute." },
            { "number": 4, "step": "Heat oil in a wok and scramble the eggs until just set, then set aside." },
            { "number": 5, "step": "Sauté chopped tomatoes until they soften and release juices." },
            { "number": 6, "step": "Add the eggs back in and serve over steamed white rice." }
          ]
        }
      ]
    },
    {
      "id": 102,
      "title": "Shakshuka",
      "readyInMinutes": 20,
      "cuisines": ["Mediterranean"],
      "extendedIngredients": [
        {
          "name": "onion",
          "amount": 1,
          "measures": { "metric": { "amount": 1, "unitShort": "pc" } }
        },
        {
          "name": "egg",
          "amount": 6,
          "measures": { "metric": { "amount": 6, "unitShort": "pc" } }
        },
        {
          "name": "tomato",
          "amount": 6,
          "measures": { "metric": { "amount": 6, "unitShort": "pc" } }
        },
        {
          "name": "garlic",
          "amount": 2,
          "measures": { "metric": { "amount": 2, "unitShort": "pc" } }
        },
        {
          "name": "coriander",
          "amount": 2,
          "measures": { "metric": { "amount": 2, "unitShort": "g" } }
        },
        {
          "name": "salt",
          "amount": 2,
          "measures": { "metric": { "amount": 2, "unitShort": "g" } }
        },
        {
          "name": "paprika",
          "amount": 3,
          "measures": { "metric": { "amount": 3, "unitShort": "g" } }
        },
      ],
      "analyzedInstructions": [
        {
          "steps": [
            { "number": 1, "step": "Saute chopped onions and garlic with extra virgin olive oil." },
            { "number": 2, "step": "Season with salt, coriander, paprika, cumin, and crushed pepper flakes." },
            { "number": 3, "step": "Cook till vegetables are tender, then add diced tomatoes." },
            { "number": 4, "step": "Bring the tomatoes to a boil and simmer for 15 minutes." },
            { "number": 5, "step": "Add the eggs and let simmer." },
            { "number": 6, "step": "Serve with parsely garnish." },
          ]
        }
      ]
    },
    {
      "id": 103,
      "title": "Breakfast Sandwich",
      "readyInMinutes": 10,
      "cuisines": ["American"],
      "extendedIngredients": [
        {
          "name": "bread",
          "amount": 2,
          "measures": { "metric": { "amount": 2, "unitShort": "slices" } }
        },
        {
          "name": "egg",
          "amount": 1,
          "measures": { "metric": { "amount": 1, "unitShort": "pc" } }
        }
      ],
      "analyzedInstructions": [
        {
          "steps": [
            { "number": 1, "step": "Toast the bread slices until golden brown." },
            { "number": 2, "step": "Fry the egg to your preference and place it between the toast." }
          ]
        }
      ]
    },
  ],
  "totalResults": 2
};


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
        const profileRef = doc(db, 'users', user.uid, 'profile', 'data');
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
          const name = item.itemName;
          if (!grouped[name]) {
            // We store the name and a running total of the quantity
            grouped[name] = { 
              name: name, 
              totalQty: 0, 
              unit: item.unit 
            };
          }
          grouped[name].totalQty += parseInt(item.quantity || 0);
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
  if (!selectedIngredients.value.find(i => i.name === item.name)) {
    selectedIngredients.value.push(item);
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

// query 3 recipes, parse, cache
const handleRecipeSearch = async () => {
  try {
    // Query Spoonacular for 3 recipes (Logic to be implemented)
    // Endpoint: endpoint
    // Params: params
    // const response = await fetch(endpoint);
    // const rawData = await response.json();

    // CURRENTLY USING PLACEHOLDER tomato_egg_rice_data to simulate a successful API response
    // PLEASE INFORM GC IF THE RESPONSE SCHEMA DIFFERS FROM THE DUMMY'S SCHEMA and provide the actual schema
    // THE PLACEHOLDER IS DECLARED AS A CONST ABOVE WITH THE OTHER CONSTANTS
    const rawData = raw_tomato_egg_rice_data
    const rawResults = rawData.results || [];

    // Parse and cache each recipe
    recipes.value = rawResults.map(raw => {
      const fullParsed = parseSpoonacularResponse(raw);

      return {
        id: raw.id,
        name: fullParsed.name,
        time: fullParsed.time_mins,
        displayIngredients: fullParsed.ingredients.slice(0, 5).map(i => i.name),
        
        // Full data cache (passed to modals)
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