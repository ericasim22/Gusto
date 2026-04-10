<template>
  <div class="p-4 p-lg-5 add-items-container">
    
    <div class="header-container mb-5">
      <div class="header-text">
        <PageTitle>Add Items</PageTitle>
        <p class="description">Enter the details of the items you wish to add to your pantry below or use the scanner.</p>
      </div>
      <input ref="receiptInput" type="file" accept=".png,.jpg,.jpeg,.jfif" style="display: none" @change="onFileSelected"/>
      <ScanReceiptButton @scan="handleScan" :disabled="isScanning"/>
    </div>

    <div class="table-container">
      <table class="custom-table">
        <thead>
          <tr>
            <th>Item Name</th>
            <th>Category</th>
            <th class="col-qty">Quantity</th>
            <th class="col-unit">Units</th>
            <th>Purchase Date</th>
            <th>Expiry Date</th>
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

    <div class="button-group mt-5">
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
import ScanReceiptButton from '../components/ScanReceiptButton.vue';
import axios from 'axios';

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
  category: 'Misc / Others',
  quantity: '',
  unit: 'pc',
  purchaseDate: getTodayDate(),
  expiryDate: ''
});

const inventoryBatch = ref([createEmptyRow()]);
const isSaving = ref(false);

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
    item.category !== '' &&
    item.quantity !== '' && item.quantity > 0 &&
    item.purchaseDate !== '' &&
    item.expiryDate !== ''
  );
});

const saveToDatabase = async () => {
  if (!isBatchValid.value) return;

  if (isSaving.value) {
    alert("Adding items to pantry...");
    return;
  }

  const user = auth.currentUser;
  if (!user) {
    alert("Please log in to save items to your pantry.");
    return;
  }

  isSaving.value = true;

  try {
    const pantryRef = collection(db, `users/${user.uid}/pantryItems`);

    for (const item of inventoryBatch.value) {
      const [pYear, pMonth, pDay] = item.purchaseDate.split('-');
      const pDate = new Date(pYear, pMonth - 1, pDay);

      const [eYear, eMonth, eDay] = item.expiryDate.split('-');
      const eDate = new Date(eYear, eMonth - 1, eDay);

      const cleanName = item.name.trim().toLowerCase().replace(/\b\w/g, char => char.toUpperCase());

      await addDoc(pantryRef, {
        category: item.category,
        itemName: cleanName,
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
  } finally {
    isSaving.value = false;
  }
};

//scanning receipt logic
const receiptInput = ref(null);

const handleScan = () => {
  receiptInput.value.click();
};

const toBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      const base64Data = result.split(',')[1];
      resolve(base64Data);
    }
    reader.onerror = (error) => {
      reject(error);
    };
    reader.readAsDataURL(file);
  });
};

const scanReceipt = async (base64Image, mimeType) => {
  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`,
    {
      contents: [{
        parts: [
          {
            inline_data: {
              mime_type: mimeType,
              data: base64Image
            }
          },
          {
            text: `You are a receipt scanner. Your only job is to extract all line items from this receipt exactly as they appear.

Return ONLY a valid JSON array, no explanation, no markdown, no backticks. Example:
[
  {
    "inputName": "COLLAB SHABU SHABU",
    "quantity": 500,
    "unit": "g",
    "purchaseDate": "${getTodayDate()}",
    "expiryDate": null,
  }
]

Rules:
- Extract ALL line items exactly as printed, do not skip anything yet
- "inputName" must be copied exactly from the receipt, do not modify or interpret
- "purchaseDate" is today if not on receipt: ${getTodayDate()}
- "unit" must be one of: "g", "ml", "pc", "tsp", "tbsp", "cup"
- Assign unit based on the item type:
  - "g"    → weight-based foods: meat, seafood, produce, grains, cheese (e.g. Chicken Breast, Rice, Broccoli)
  - "ml"   → all liquids and beverages: cooking oil, sauces, milk, juice, soft drinks, water, alcohol (e.g. Olive Oil, Orange Juice, Soy Sauce, Coke, Milo, Beer)
  - "pc"   → count-based foods: whole items, packaged snacks, eggs, canned goods, bread (e.g. Eggs, Bread Loaf, Biscuits, Instant Noodles)
  - "tsp"  → small volume spices/condiments used in teaspoon amounts (e.g. Salt, Baking Powder, Vanilla Extract)
  - "tbsp" → medium volume condiments used in tablespoon amounts (e.g. Peanut Butter, Mayonnaise, Tomato Paste)
  - "cup"  → dry or liquid ingredients measured in cups (e.g. Flour, Sugar, Rolled Oats)
- When in doubt between "g" and "pc", prefer "pc" for packaged items and "g" for raw/loose items
- When in doubt between "ml" and "pc", prefer "pc" if the beverage comes in a countable container (bottle, can, carton)
- "expiryDate" is null if not printed on receipt
- Quantity must be a number
- Do not filter or categorise at this stage`
          }
        ]
      }]
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': import.meta.env.VITE_GEMINI_API_KEY 
      }
    }
  );

  const rawText = response.data.candidates[0].content.parts[0].text;
  return JSON.parse(rawText);
};

//2nd api call
const processScannedInput = async (scannedItems) => {
  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`,
    {
      contents: [{
        parts: [{
          text: `You are a food item classifier for a pantry app. You will receive a list of raw receipt line item names.

Your jobs are:
1. Determine if each item is a food item or not
2. If it IS a food item, generalized the name and assign a category
3. If it is NOT a food item (e.g. plastic bags, tax, delivery fee, loyalty points, vouchers, discounts, ToiletPaper), exclude it entirely

Input items: ${JSON.stringify(scannedItems.map(i => i.inputName))}

Return ONLY a valid JSON array of food items only, no explanation, no markdown, no backticks:
[
  {
    "originalName": "COLLAB SHABU SHABU",
    "generalizedName": "Shabu Shabu Meat",
    "category": "Meat & Poultry",
    "isFood": true
  }
]

Generalization rules:
- Remove store-specific prefixes like "PSR", "COLLAB", "FP", "NTU" from names
- Convert brand names to generic food names:
  e.g. "PSR SEA CUCUMBER" → "Sea Cucumber"
  e.g. "PSR YONG TAU FOO" → "Yong Tau Foo"
  e.g. CHOBANI Yogurt → "Yogurt"
- Use proper title case for generalized names

Category rules:
- "category" must be EXACTLY one of: "Produce", "Meat & Poultry", "Seafood", "Dairy & Eggs", "Grains & Carbs", "Spices and Condiments", "Pantry Staples", "Snacks & Sweets", "Beverages & Alcohol", "Frozen Foods", "Misc / Others"
- If unsure, default to "Misc / Others"

Important:
- Only include items where "isFood" is true in the output array
- Return items in the SAME ORDER as the input list (excluding non-food items)`
        }]
      }]
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': import.meta.env.VITE_GEMINI_API_KEY
      }
    }
  );

  const rawText = response.data.candidates[0].content.parts[0].text;
  return JSON.parse(rawText);
};

const isScanning = ref(false);
const onFileSelected = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  isScanning.value = true;

  try {
    const base64 = await toBase64(file);
    const scannedItems = await scanReceipt(base64, file.type);

    if (scannedItems.length > 0) {
      inventoryBatch.value = scannedItems.map(item => ({
        name: item.itemName,
        quantity: item.quantity,
        unit: item.unit.toLowerCase(),
        purchaseDate: item.purchaseDate ?? getTodayDate(),
        expiryDate: item.expiryDate ?? '',
        category: item.category ?? 'Misc / Others'
      }));
    } else {
      alert("No food items detected on the receipt.");
    }
  } catch (err) {
    console.error("Receipt scan failed:", err);
    alert("Failed to scan receipt. Please try again or add items manually.");
  } finally {
    isScanning.value = false;
  }
};
</script>

<style lang="scss" scoped>
@use "sass:color";

.add-items-container {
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

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.description {
  font-size: 1.2em;
  color: $brown;
  margin-bottom: 0; 
}

.table-container {
  border-radius: 0.5em;
  overflow: hidden; 
  margin-bottom: 1.25em;
  box-shadow: 0 0.1em 0.1em 0 color.adjust($black, $lightness: 60%);
}

.custom-table {
  width: 100%;
  border-collapse: collapse;

  thead {
    background-color: $green;
  }

  tbody tr {
    height: 3.5em;
    background-color: $true-white;
    transition: background-color 0.2s ease-in-out;
  }

  th {
    padding: 0.625em;
  }
  
  .col-qty {
    width: 6.25em;
  }
  
  .col-unit {
    width: 7.5em;
  }
}

.button-group {
  text-align: right;
}

.save-btn,
.add-row-btn {
  color: $black;
  font-weight: bold;
  border: none;
  border-radius: 0.5em;
  padding: 0.65em 1.5em;
  transition: background-color 0.2s ease-in-out;
}

.add-row-btn {
  background-color: $tan;
  margin-right: 2em;

  &:hover { background-color: color.adjust($tan, $lightness: -10%); }
}

.save-btn {
  background-color: $green;
  
  &:disabled {
    background-color: $light-green;
    color: rgba($black, 0.8);
    cursor: not-allowed;
  }
  
  &:hover:not(:disabled) { background-color: color.adjust($green, $lightness: -10%); }
}
</style>