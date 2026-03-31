<template>
  <div class="add-items-container">
    
    <div class="header-container">
      <div class="header-text">
        <PageTitle>Add Items</PageTitle>
        <p class="description">Enter the details of the items you wish to add to your pantry below or use the scanner.</p>
      </div>
      
      <button class="scan-btn">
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
          <AddItemRow 
            v-for="(item, index) in inventoryBatch" 
            :key="index" 
            :item="item" 
            @remove="removeRow(index)" 
          />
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
import AddItemRow from '../components/AddItemRow.vue';

const auth = getAuth(firebaseApp);

const getTodayDate = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const createEmptyRow = () => ({
  name: '',
  quantity: '',
  unit: 'pcs',
  purchaseDate: getTodayDate(),
  expiryDate: ''
});

const inventoryBatch = ref([createEmptyRow()]);

const addRow = () => {
  inventoryBatch.value.push(createEmptyRow());
};

const removeRow = (index) => {
  if (inventoryBatch.value.length > 1) {
    inventoryBatch.value.splice(index, 1);
  } else {
    inventoryBatch.value[0] = createEmptyRow();
  }
};

const isBatchValid = computed(() => {
  return inventoryBatch.value.every(item => 
    item.name.trim() !== '' &&
    item.quantity !== '' && item.quantity > 0 &&
    item.purchaseDate !== '' &&
    item.expiryDate !== ''
  );
});

const calculateDaysToExpiry = (expiryDateString) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDateString);
  const diffTime = expiry - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const saveToDatabase = async () => {
  if (!isBatchValid.value) return;

  const invalidRowIndex = inventoryBatch.value.findIndex(item => item.purchaseDate > item.expiryDate);
  
  if (invalidRowIndex !== -1) {
    const itemName = inventoryBatch.value[invalidRowIndex].name || `Row ${invalidRowIndex + 1}`;
    alert(`Error saving "${itemName}": The purchase date cannot be after the expiry date.`);
    return;
  }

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
  color: $brown;
  margin-bottom: 0; 
}

.scan-btn {
  background-color: $light-blue;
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
  transition: background-color 0.2s;
  
  &:hover { background-color: color.adjust($light-blue, $lightness: -10%); }
}

.camera-icon {
  width: 20px;
  height: 20px;
}

.table-container {
  border-radius: 8px;
  overflow: hidden; 
  margin-bottom: 20px;
  box-shadow: 0 4px 6px color.adjust($black, $lightness: 77.5%);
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
  background-color: color.adjust($white, $lightness: -2%);
}

.custom-table td {
  vertical-align: middle;
  padding: 0.75rem 1.5rem;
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

  &:hover { background-color: color.adjust($tan, $lightness: -10%); }
}

.save-btn {
  background-color: $green;
  color: $black;
  border: none;
  font-weight: bold;
  border-radius: 8px;
  padding: 10px 30px;
  transition: background-color 0.2s;

  &:disabled {
    background-color: $light-green;
    color: rgba($black, 0.5);
    cursor: not-allowed;
  }
  
  &:hover:not(:disabled) { background-color: color.adjust($green, $lightness: -10%); }
}

</style>