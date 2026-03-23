<template>
  <div class="add-items-container">
    <div class="header-section">
      <PageTitle>Add Items</PageTitle>
      <p class="description">Enter the details of the items you wish to add to your pantry below:</p>
    </div>

    <div class="table-container">
      <table class="table custom-table">
        <thead>
          <tr>
            <th>Item Name</th>
            <th>Quantity</th>
            <th>Units</th>
            <th>Date of Purchase</th>
            <th>Date of Expiry</th>
            <th></th> </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in inventoryBatch" :key="index">
            <td>
              <input type="text" v-model="item.name" class="form-control custom-input" placeholder="e.g. Pork Ribs" />
            </td>
            <td>
              <input type="number" v-model="item.quantity" class="form-control custom-input" min="1" placeholder="0" />
            </td>
            <td>
              <select v-model="item.unit" class="form-select custom-input">
                <option value="g">g</option>
                <option value="ml">ml</option>
                <option value="pc">pcs</option>
              </select>
            </td>
            <td>
              <input type="date" v-model="item.purchaseDate" class="form-control custom-input" />
            </td>
            <td>
              <input type="date" v-model="item.expiryDate" class="form-control custom-input" />
            </td>
            <td class="action-cell">
              <button @click="removeRow(index)" class="delete-btn" title="Remove Row">
                🗑️
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="button-group">
      <button @click="addRow" class="btn add-row-btn">+ Add Row</button>
      <button @click="saveToDatabase" class="btn save-btn" :disabled="!isBatchValid">Save</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import firebaseApp, { db } from '../firebase.js'; // Adjust this path if firebase.js is in a different folder
import PageTitle from '../components/PageTitle.vue';

// Initialize Firebase services
const auth = getAuth(firebaseApp);

// Helper to get today's date in YYYY-MM-DD format for default values
const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
};

// Function to generate a fresh, empty row
const createEmptyRow = () => ({
  name: '',
  quantity: '',
  unit: 'pcs',
  purchaseDate: getTodayDate(),
  expiryDate: ''
});

// State: The array holding all current rows
const inventoryBatch = ref([createEmptyRow()]);

// Add a new empty row to the table
const addRow = () => {
  inventoryBatch.value.push(createEmptyRow());
};

// Remove a specific row (keeps at least one row visible)
const removeRow = (index) => {
  if (inventoryBatch.value.length > 1) {
    inventoryBatch.value.splice(index, 1);
  } else {
    // If it's the last row, just clear it instead of deleting it
    inventoryBatch.value[0] = createEmptyRow();
  }
};

// Validation: Ensure no fields are left blank before allowing 'Save'
const isBatchValid = computed(() => {
  return inventoryBatch.value.every(item => 
    item.name.trim() !== '' &&
    item.quantity !== '' && item.quantity > 0 &&
    item.purchaseDate !== '' &&
    item.expiryDate !== ''
  );
});

// Function to calculate days to expiry based on today
const calculateDaysToExpiry = (expiryDateString) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDateString);
  const diffTime = expiry - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};


const saveToDatabase = async () => {
  if (!isBatchValid.value) return;

  try {
    for (const item of inventoryBatch.value) {
      const daysToExpiry = calculateDaysToExpiry(item.expiryDate);

      const newSubItem = {
        id: Date.now() + Math.random().toString(16).slice(2), 
        qty: item.quantity,
        unit: item.unit,
        purchase: item.purchaseDate,
        expiry: item.expiryDate,
        days: daysToExpiry,
        status: daysToExpiry <= 0 ? 'red' : daysToExpiry <= 3 ? 'yellow' : 'green'
      };

      const docId = item.name.trim().toLowerCase().replace(/\s+/g, '-');
      const docRef = doc(db, 'pantry', docId);

      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const currentSubItems = docSnap.data().subItems || [];
        await setDoc(docRef, {
          subItems: [...currentSubItems, newSubItem]
        }, { merge: true });
      } else {
        await setDoc(docRef, {
          name: item.name, 
          expanded: true,
          subItems: [newSubItem]
        });
      }
    }
    
    alert("Items successfully added to your Gusto pantry!");
    inventoryBatch.value = [createEmptyRow()];

  } catch (error) {
    console.error("Error saving to Firebase: ", error);
    alert("There was an error saving your items. Check the console.");
  }
};
</script>

<style lang="scss" scoped>
/* Using your project's color scheme assuming these variables exist globally. 
   If they don't, replace $clay with '#A47E64' and $gusto-green with '#4A7c59' etc. */

.add-items-container {
  padding: 40px;
  max-width: 1200px;
  margin: 0 auto;
  min-height: 100vh;
  position: relative;
  z-index: 1;

  &::before {
    content: "";
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw; 
    height: 150vh;
    z-index: -1; 
    
    background-image: url('@/assets/green_field.png');
    background-repeat: no-repeat;
    background-position: bottom center;
    background-size: cover; 
    
    pointer-events: none;
  }
}

.header-section {
  margin-bottom: 30px;
}

.page-title {
  font-size: 48px;
  font-weight: 800;
  color: $clay; /* Fallback: #A47E64 */
  margin-bottom: 10px;
}

.description {
  font-size: 1.2rem;
  color: #555;
}

.table-container {
  background-color: #fff;
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
}

.custom-table th {
  color: $clay;
  font-weight: 600;
  border-bottom: 2px solid #eee;
  padding-bottom: 15px;
}

.custom-table td {
  vertical-align: middle;
  padding: 10px 5px;
}

.custom-input {
  background-color: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 10px;
}

.action-cell {
  text-align: center;
}

.delete-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.delete-btn:hover {
  transform: scale(1.1);
}

.button-group {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
}

.add-row-btn {
  background-color: #e0e0e0;
  color: #333;
  font-weight: 600;
  border-radius: 8px;
  padding: 10px 20px;
}

.save-btn {
  background-color: $gusto-green; /* Fallback: #4A7c59 */
  color: white;
  font-weight: bold;
  border-radius: 8px;
  padding: 10px 30px;
}

.save-btn:disabled {
  background-color: #a5d6a7;
  cursor: not-allowed;
}
</style>