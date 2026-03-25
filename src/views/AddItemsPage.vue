<template>
  <div class="add-items-container">
    
    <div class="header-container">
      <div class="header-text">
        <PageTitle>Add Items</PageTitle>
        <p class="description">Enter the details of the items you wish to add to your pantry below or use the scanner.</p>
      </div>
      
      <button class="btn scan-btn">
        <svg class="camera-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
          <circle cx="12" cy="13" r="4"></circle>
        </svg>
        Scan Receipt
      </button>
    </div>

    <div class="table-container">
      <table class="custom-table">
        <thead>
          <tr>
            <th>Item Name</th>
            <th>Quantity</th>
            <th>Units</th>
            <th>Date of Purchase</th>
            <th>Date of Expiry</th>
            <th></th> 
          </tr>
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
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import firebaseApp, { db } from '../firebase.js'; 
import PageTitle from '../components/PageTitle.vue';

// Initialize Firebase services
const auth = getAuth(firebaseApp);

// Helper to get today's date in YYYY-MM-DD format for default values
const getTodayDate = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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

  const user = auth.currentUser;
  if (!user) {
    alert("Please log in to save items to your pantry.");
    return;
  }

  try {
    
    const pantryRef = collection(db, `users/${user.uid}/pantryItems`);

    for (const item of inventoryBatch.value) {
      const [pYear, pMonth, pDay] = item.purchaseDate.split('-');
      const pDate = new Date(pYear, pMonth - 1, pDay);

      const [eYear, eMonth, eDay] = item.expiryDate.split('-');
      const eDate = new Date(eYear, eMonth - 1, eDay);

      await addDoc(pantryRef, {
        category: 'General',
        itemName: item.name,
        quantity: parseInt(item.quantity),
        unit: item.unit,
        purchaseDate: Timestamp.fromDate(pDate),
        expiryDate: Timestamp.fromDate(eDate)
      });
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
@use "sass:color";

/* Local color variables mapped from your project */
$true-white: #FFFFFF;
$light-beige: #F5F2E8;
$tan: #F0EAD2;
$light-green: #DDE5B6;
$green: #ADC178;
$clay: #6C584C;
$blue: #338CF6;
$black: #262626;

.add-items-container {
  padding: 40px;
  max-width: 1200px;
  margin: 0 auto;
  min-height: 100vh;
  position: relative;
  z-index: 1;
  font-family: 'Inter', sans-serif;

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

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 30px;
}

.header-text {
  flex: 1;
}

.page-title {
  margin-bottom: 10px;
}

.description {
  font-size: 1.2rem;
  color: #555;
  margin-bottom: 0; 
}

.scan-btn {
  background-color: rgba($blue, 0.15);
  color: $black;
  font-weight: 600;
  border-radius: 20px;
  padding: 0.75rem 1.5rem;
  border: none;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 1rem;
  margin-left: 20px;
}

.camera-icon {
  width: 20px;
  height: 20px;
}

.table-container {
  border-radius: 8px;
  overflow: hidden; 
  margin-bottom: 20px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05); 
}

.custom-table {
  width: 100%;
  border-collapse: collapse;
}

.custom-table thead {
  background-color: $green;
}

.custom-table th {
  color: $black;
  font-weight: 700;
  padding: 1rem 1.5rem;
  text-align: left;
  border: none;
}

.custom-table tbody tr {
  background-color: $true-white;
  border-bottom: 2px solid $light-beige;
  transition: background-color 0.2s;
}

.custom-table tbody tr:hover {
  background-color: #fafafa;
}

.custom-table td {
  vertical-align: middle;
  padding: 0.75rem 1.5rem;
}

.custom-input {
  background-color: #f8f9fa; 
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 10px;
  width: 100%;
  color: $black;
  transition: background-color 0.2s, border 0.2s;
}

.custom-input:focus {
  background-color: $true-white;
  border: 1px solid rgba($black, 0.2);
  outline: none;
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
  background-color: $tan;
  color: $black;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  transition: background-color 0.2s;
}

.add-row-btn:hover {
  background-color: color.adjust($tan, $lightness: -5%);
}

.save-btn {
  background-color: $green;
  color: $black;
  border: none;
  font-weight: bold;
  border-radius: 8px;
  padding: 10px 30px;
  transition: background-color 0.2s;
}

.save-btn:hover:not(:disabled) {
  background-color: color.adjust($green, $lightness: -5%);
}

.save-btn:disabled {
  background-color: $light-green;
  color: rgba($black, 0.5);
  cursor: not-allowed;
}
</style>