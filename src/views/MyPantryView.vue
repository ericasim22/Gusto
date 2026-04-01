<template>
    <main class="main-content">
      <MyPantry 
        :items="pantryItems"
        @open-edit="openEditModal" 
        @open-delete="openDeleteModal" 
        @open-clear-expired="openConfirmClearModal"
      />

      <div v-if="showConfirmClearModal" class="custom-modal-overlay" @click.self="showConfirmClearModal = false">
        <div class="custom-modal-content">
          <div class="modal-header">
            <h2>Confirm Action</h2>
            <button class="close-btn" @click="showConfirmClearModal = false">✖</button>
          </div>
          <p class="warning-text">This action cannot be undone</p>
          
          <h3 class="confirm-question">
            Are you sure you want to permanently remove all expired items from your pantry?
          </h3>

          <div class="modal-actions">
            <button class="btn-cancel" @click="showConfirmClearModal = false">Cancel</button>
            <button class="btn-danger" @click="executeClearExpired">Confirm Deletion</button>
          </div>
        </div>
      </div>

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
              <strong>🎉 Success!</strong>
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
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import MyPantry from '../components/MyPantry.vue';
import EditItem from '../components/EditItem.vue';
import RemoveItem from '../components/RemoveItem.vue';
import RemoveCookedItems from '../components/RemoveCookedItems.vue';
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

onMounted(() => {
  if (route.query.showRemoveModal === 'true' && route.query.recipeData) {
    try {
      recipeToCook.value = JSON.parse(route.query.recipeData);
      showRemoveModal.value = true;
    } catch (error) {
      console.error(error)
    }
  }

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      const userDoc = doc(db, "users", user.uid);
      const userDetails = await getDoc(userDoc);
      const threshold = userDetails.data().expiryAlert;
      const pantryCollection = collection(db, `users/${user.uid}/pantryItems`);
      const orderedPantryCollection = query(pantryCollection, orderBy("expiryDate", "asc"));

      onSnapshot(orderedPantryCollection, (snapshot) => {
        const rawItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const grouped = {};
        
        rawItems.forEach(item => {
          const name = item.itemName;

          if (!grouped[name]) {
            grouped[name] = { id: name, name: name, expanded: false, subItems: [] };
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

          grouped[name].subItems.push({
            id: item.id, 
            name: name,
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

const openEditModal = (item) => {
  selectedItem.value = { ...item }; 
  showEditModal.value = true;
};

const openDeleteModal = (item) => {
  selectedItem.value = item;
  showDeleteModal.value = true;
};

const handleSave = async (updatedItemData) => {
  const user = auth.currentUser;
  if (!user) return;

  try {
    const docRef = doc(db, `users/${user.uid}/pantryItems`, updatedItemData.id);

    const [pDay, pMonth, pYear] = updatedItemData.purchase.split('-');
    const pDate = new Date(pYear, pMonth - 1, pDay);
    
    const [eDay, eMonth, eYear] = updatedItemData.expiry.split('-');
    const eDate = new Date(eYear, eMonth - 1, eDay);

    await updateDoc(docRef, {
      itemName: updatedItemData.name,
      quantity: parseInt(updatedItemData.qty),
      unit: updatedItemData.unit,
      purchaseDate: Timestamp.fromDate(pDate),
      expiryDate: Timestamp.fromDate(eDate)
    });
    
  } catch (error) {
    console.error(error);
  }
  
  showEditModal.value = false;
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
        category: item.category || 'General',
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
        type: 'Wastage', 
        category: selectedItem.value.category || 'General',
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
    showRemoveModal.value = false;

    showSuccessToast.value = true;
    setTimeout(() => {
      showSuccessToast.value = false;
    }, 3000);

  } catch (error) {
    console.error(error);
  }
};
</script>

<style lang="scss" scoped>
@use "sass:color";

$true-white: #FFFFFF;
$terracotta: #A98467;
$clay: #6C584C;
$red: #FF8E7F;
$black: #262626;
$grey: #F1F1F1;
$green: #A3B18A;
$brown: #582F0E;

.main-content {
  flex: 1;
}

.custom-modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  font-family: 'Inter', sans-serif;
}

.custom-modal-content {
  background: $true-white;
  border: 6px solid $clay;
  border-radius: 24px;
  padding: 2rem 3rem;
  width: 90%;
  max-width: 500px;
  text-align: center;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  h2 {
    color: $clay;
    font-size: 2.5rem;
    font-weight: 700;
    margin: 0;
  }
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: $clay;
  cursor: pointer;
  font-weight: bold;
}

.warning-text {
  color: $terracotta;
  font-style: italic;
  margin-top: 0.5rem;
  margin-bottom: 2rem;
  border-bottom: 1px solid $clay;
  padding-bottom: 1rem;
}

.confirm-question {
  font-size: 1.3rem;
  color: $clay;
  margin-bottom: 2.5rem;
  line-height: 1.4;
}

.modal-actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.btn-cancel {
  background-color: $grey;
  color: $black;
  border: none;
  border-radius: 25px;
  padding: 0.75rem 2rem;
  font-weight: 700;
  font-size: 1.1rem;
  cursor: pointer;
  
  &:hover { background-color: color.adjust($grey, $lightness: -10%); }
}

.btn-danger {
  background-color: $red;
  color: $black;
  border: none;
  border-radius: 25px;
  padding: 0.75rem 2rem;
  font-weight: 700;
  font-size: 1.1rem;
  cursor: pointer;
  
  &:hover { background-color: color.adjust($red, $lightness: -10%); }
}

.rect-toast {
  position: fixed;
  bottom: 30px;
  right: 30px;
  background-color: $true-white; 
  color: $black;
  width: 350px;
  border-radius: 12px;
  z-index: 4000;
  border: 2px solid $brown;
  overflow: hidden;

  .toast-header {
    background-color: $green;
    padding: 0.5rem 1rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba(0,0,0,0.05);

    .header-left {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    strong {
      font-weight: 700;
      font-size: 1rem;
      color: $brown;
    }
  }
  .toast-body {
    padding: 1rem;
    
    p {
      margin: 0;
      font-size: 1rem;
      line-height: 1.4;
      color: $black;
    }
  }

  .btn-close {
    background-size: 0.8rem;
    box-shadow: none;
    opacity: 0.6;
    transition: opacity 0.2s;
    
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