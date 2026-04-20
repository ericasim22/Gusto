<template>
    <main class="main-content">
      <MyPantry 
        :items="pantryItems"
        :has-expired="isPantryExpired"
        @open-edit="openEditModal" 
        @open-delete="openDeleteModal" 
        @open-clear-expired="openConfirmClearModal"
        @open-custom-meal="openCustomMealModal"
      />

    <DeleteAllExpired 
      v-if="showConfirmClearModal" 
      @close="showConfirmClearModal = false" 
      @confirm="executeClearExpired" 
    />

      <RemoveCookedItems 
        v-if="showRemoveModal" 
        :recipe="recipeToCook" 
        :pantry="pantryItems"
        @close="showRemoveModal = false"
        @confirm="handleInventoryDeduction"
      />

      <Transition name="toast">
        <div v-if="showSuccessToast" class="custom-toast rect-toast shadow-lg">
          <div class="toast-header">
            <div class="header-left">
              <strong>Success!</strong>
            </div>
            <button type="button" class="btn-close" @click="showSuccessToast = false" aria-label="Close"></button>
          </div>
          <div class="toast-body">
            <p>Pantry updated successfully.</p>
          </div>
        </div>
      </Transition>
    </main>

    <EditItem 
      v-if="showEditModal" 
      :item="selectedItem" 
      @close="showEditModal = false" 
      @save="handleSave" 
    />

    <RemoveItem 
      v-if="showDeleteModal" 
      :item="selectedItem" 
      @close="showDeleteModal = false" 
      @confirm="handleConfirmDelete" 
    />
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
import { useRoute } from 'vue-router';
import MyPantry from '../components/MyPantry.vue';
import EditItem from '../components/EditItem.vue';
import RemoveItem from '../components/RemoveItem.vue';
import RemoveCookedItems from '../components/RemoveCookedItems.vue';
import DeleteAllExpired from '../components/DeleteAllExpired.vue';
import { db } from '../firebase';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, doc, updateDoc, addDoc, deleteDoc, Timestamp, getDoc, orderBy, query } from 'firebase/firestore';
import { getDaysToExpiry, isExpired, isExpiringSoon } from '@/utils/dateToExpiry.js';

const route = useRoute();
const recipeToCook = ref(null);
const pantryItems = ref([]);
const auth = getAuth();
const showEditModal = ref(false);
const showDeleteModal = ref(false);
const showRemoveModal = ref(false);
const showConfirmClearModal = ref(false);
const showSuccessToast = ref(false);
const selectedItem = ref(null);


const isPantryExpired = computed(() => {
  return pantryItems.value.some(group => 
    group.subItems.some(item => item.status === 'red')
  );
});

onMounted(() => {
  if (route.query.showRemoveModal === 'true' && window.history.state?.recipeData) {
    recipeToCook.value = window.history.state.recipeData;
    showRemoveModal.value = true;
  }

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      const userDoc = doc(db, "users", user.uid);
      const userDetails = await getDoc(userDoc);
      const threshold = userDetails.data().expiryAlert;
      const pantryCollection = collection(db, `users/${user.uid}/pantryItems`);
      const orderedPantryCollection = query(pantryCollection, orderBy("expiryDate", "asc"));

      // Listen for real-time updates to pantry items and group them by item name
      onSnapshot(orderedPantryCollection, (snapshot) => {
        const rawItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const grouped = {};
        
        rawItems.forEach(item => {
          const rawName = item.itemName || 'Unnamed Item';
          const groupKey = rawName.trim().toLowerCase();

          if (!grouped[groupKey]) {
            grouped[groupKey] = { id: groupKey, name: rawName, expanded: false, subItems: [] };
          }

          const eDate = item.expiryDate.toDate();
          const pDate = item.purchaseDate.toDate();
          const expiryCountDown = getDaysToExpiry(eDate);
          const expired = isExpired(eDate);
          const isExpiring = isExpiringSoon(eDate, threshold);

          const formatLocal = (timestamp) => {
            const year = timestamp.getFullYear();
            const month = String(timestamp.getMonth() + 1).padStart(2, '0');
            const day = String(timestamp.getDate()).padStart(2, '0');
            return `${day}-${month}-${year}`;
          };

          let status = 'green';
          if (expired) {
            status = 'red';    
          } else if (isExpiring) {
            status = 'yellow'; 
          }

          const pDateFormatted = formatLocal(pDate);
          const eDateFormatted = formatLocal(eDate);

          grouped[groupKey].subItems.push({
            id: item.id, 
            name: rawName,
            qty: item.quantity,
            unit: item.unit,
            purchase: pDateFormatted,
            expiry: eDateFormatted,
            days: expiryCountDown,
            status: status,
            category: item.category 
          });
        });

        pantryItems.value = Object.values(grouped);
      });
    }
  });
});

// edit item modal handlers
const openEditModal = (item) => {
  selectedItem.value = { ...item }; 
  showEditModal.value = true;
};

// delete item modal handlers
const openDeleteModal = (item) => {
  selectedItem.value = item;
  showDeleteModal.value = true;
};


const openCustomMealModal = () => {
  recipeToCook.value = {
    name: 'Custom Meal',
    ingredients: []
  };
  showRemoveModal.value = true;
};

// save changes from edit item modal to Firebase, then show success toast
const handleSave = async (updatedItemData) => {
  const user = auth.currentUser;
  if (!user) return;

  try {
    const docRef = doc(db, `users/${user.uid}/pantryItems`, updatedItemData.id);

    const [pDay, pMonth, pYear] = updatedItemData.purchase.split('-');
    const pDate = new Date(pYear, pMonth - 1, pDay);
    
    const [eDay, eMonth, eYear] = updatedItemData.expiry.split('-');
    const eDate = new Date(eYear, eMonth - 1, eDay);

    const cleanName = updatedItemData.name.trim().toLowerCase().replace(/\b\w/g, char => char.toUpperCase());

    await updateDoc(docRef, {
      itemName: cleanName,
      category: updatedItemData.category,
      quantity: parseInt(updatedItemData.qty),
      unit: updatedItemData.unit,
      purchaseDate: Timestamp.fromDate(pDate),
      expiryDate: Timestamp.fromDate(eDate)
    });

    showSuccessToast.value = true;
    setTimeout(() => {
      showEditModal.value = false;
    }, 100)
    setTimeout(() => {
      showSuccessToast.value = false;
    }, 3000);
    
  } catch (error) {
    console.error(error);
    alert("Failed to update item. Please try again.");
  }
};

const openConfirmClearModal = () => {
  const hasExpiredItems = pantryItems.value.some(group => 
    group.subItems.some(item => item.status === 'red')
  );

  if (!hasExpiredItems) {
    alert("Your pantry is looking good! There are no expired items to clear.");
    return;
  }

  showConfirmClearModal.value = true;
};

// Permanently delete all expired items and log the action in inventoryLogs, then show success toast
const executeClearExpired = async () => {
  const user = auth.currentUser;
  if (!user) return;

  showConfirmClearModal.value = false; 

  const expiredItems = [];
  pantryItems.value.forEach(group => {
    group.subItems.forEach(item => {
      if (item.status === 'red') {
        expiredItems.push(item);
      }
    });
  });

  try {
    const logsRef = collection(db, `users/${user.uid}/inventoryLogs`);

    for (const item of expiredItems) {
      await addDoc(logsRef, {
        type: 'Wastage', 
        category: item.category || 'Misc / Others',
        itemName: item.name || 'Unnamed Item', 
        unit: item.unit,
        dateOfAction: Timestamp.fromDate(new Date()), 
        quantity: parseInt(item.qty)
      });

      const itemRef = doc(db, `users/${user.uid}/pantryItems`, item.id);
      await deleteDoc(itemRef);
    }
    
    showSuccessToast.value = true;
    setTimeout(() => {
      showSuccessToast.value = false;
    }, 3000);
    
  } catch (error) {
    console.error(error);
  }
};

const handleConfirmDelete = async () => {
  const user = auth.currentUser;
    if (!user || !selectedItem.value) return;

    try {
      const logsRef = collection(db, `users/${user.uid}/inventoryLogs`);
      
      await addDoc(logsRef, {
        type: 'Manual', 
        category: selectedItem.value.category || 'Misc / Others',
        itemName: selectedItem.value.name || 'Unnamed Item', 
        unit: selectedItem.value.unit,
        dateOfAction: Timestamp.fromDate(new Date()), 
        quantity: parseInt(selectedItem.value.qty)
      });

      const itemRef = doc(db, `users/${user.uid}/pantryItems`, selectedItem.value.id);
      await deleteDoc(itemRef);

    } catch (error) {
      console.error(error);
    }
    
    showDeleteModal.value = false;
};

const handleInventoryDeduction = async (deductionList) => {
  const user = auth.currentUser;
  if (!user) return;

  try {
    const logsRef = collection(db, `users/${user.uid}/inventoryLogs`);

    for (const deduction of deductionList) {
      const targetName = deduction.name.toLowerCase();
      const targetUnit = deduction.unit;
      let remainingRequiredQty = Number(deduction.requiredQty);

      // Find matching item group in pantry array
      const group = pantryItems.value.find(g => g.name.toLowerCase() === targetName);
      if (!group) continue;

      // Filter subItems by exact unit match
      // These subItems are naturally ordered by expiryDate (soonest first) because of the snapshot query
      const matchingSubItems = group.subItems.filter(item => item.unit === targetUnit);

      for (const item of matchingSubItems) {
        if (remainingRequiredQty <= 0) break;

        const currentQty = Number(item.qty);
        const itemRef = doc(db, `users/${user.uid}/pantryItems`, item.id);

        if (currentQty <= remainingRequiredQty) {
          // If required amount is more than or equal to this document's quantity, delete the document
          await deleteDoc(itemRef);
          
          await addDoc(logsRef, {
            type: 'Consumed', 
            category: item.category || 'Misc / Others',
            itemName: item.name, 
            unit: item.unit,
            dateOfAction: Timestamp.fromDate(new Date()), 
            quantity: currentQty
          });

          remainingRequiredQty -= currentQty;
        } else {
          // If document has enough quantity to cover the requirement, subtract and update
          await updateDoc(itemRef, {
            quantity: currentQty - remainingRequiredQty
          });
          
          await addDoc(logsRef, {
            type: 'Consumed', 
            category: item.category || 'Misc / Others',
            itemName: item.name, 
            unit: item.unit,
            dateOfAction: Timestamp.fromDate(new Date()), 
            quantity: remainingRequiredQty
          });

          remainingRequiredQty = 0;
        }
      }
    }

    showRemoveModal.value = false;

    showSuccessToast.value = true;
    setTimeout(() => {
      showSuccessToast.value = false;
    }, 3000);

  } catch (error) {
    console.error("Error deducting inventory:", error);
  }
};

const isAnyModalActive = computed(() => {
  return showEditModal.value || showDeleteModal.value || showRemoveModal.value;
});

watch(isAnyModalActive, (active) => {
  if (active) {
    document.body.style.overflow = 'hidden';
    // Optional: Add padding-right to prevent "layout jump" from scrollbar disappearing
    document.body.style.paddingRight = '15px'; 
  } else {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  }
});
</script>

<style lang="scss" scoped>
@use "sass:color";

.main-content {
  flex: 1;
}

.confirm-question {
  font-size: 1.3em;
  color: $clay;
  margin-bottom: 2.5em;
  line-height: 1.4;
}

.modal-actions {
  display: flex;
  justify-content: center;
  gap: 1em;
}

.rect-toast {
  position: fixed;
  bottom: 30px;
  right: 30px;
  background-color: $true-white;
  color: $black;
  width: 350px;
  border-radius: 1em;
  z-index: 4000;
  border: 2px solid $brown;
  overflow: hidden;

  .toast-header {
    background-color: $green;
    padding: 0.5em 1em;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba($black, 0.05);

    .header-left {
      display: flex;
      align-items: center;
      gap: 0.75em;
    }

    strong {
      font-weight: bold;
      font-size: 1em;
      color: $brown;
    }
  }

  .toast-body {
    padding: 1em;
    
    p {
      margin: 0;
      font-size: 1em;
      line-height: 1.4;
      color: $black;
    }
  }

  .btn-close {
    background-size: 0.8rem;
    box-shadow: none;
    opacity: 0.6;
    transition: opacity 0.2s ease-in-out;
    
    &:hover {
      opacity: 1;
    }
  }
}

.toast-enter-active, .toast-leave-active {
  transition: all 0.4s ease-out;
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(100px);
}
</style>