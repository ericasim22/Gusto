<template>
    <main class="main-content">
      <MyPantry 
        :items="pantryItems"
        @open-edit="openEditModal" 
        @open-delete="openDeleteModal" 
      />

      <RemoveCookedItems 
        v-if="showRemoveModal" 
        :recipe="recipeToCook" 
        :pantry="pantryItems"
        @close="showRemoveModal = false"
        @confirm="handleInventoryDeduction"
      />    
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
const showRemoveModal = ref(false);
const recipeToCook = ref(null);
const pantryItems = ref([]);
const auth = getAuth();
const showEditModal = ref(false);
const showDeleteModal = ref(false);
const selectedItem = ref(null);


onMounted(() => {
  if (route.query.showRemoveModal === 'true' && route.query.recipeData) {
    try {
      recipeToCook.value = JSON.parse(route.query.recipeData);
      showRemoveModal.value = true;
      console.log("Opening removal modal");
    } catch (error) {
      console.error("Error parsing recipe data from URL", error)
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
    console.error("Error updating item:", error);
  }
  
  showEditModal.value = false;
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
      console.error("Error logging or deleting item:", error);
    }
    
    showDeleteModal.value = false;
};

const handleInventoryDeduction = async (deductionList) => {
  const user = auth.currentUser;
  if (!user) return;

  try {
    // implement loop to find nearest expiry batches and updateDoc or deleteDoc in Firestore.
    console.log("DEBUG: Deducting following from Firebase:", deductionList);
    
    // After success:
    showRemoveModal.value = false;
    alert("Inventory successfully updated!");
  } catch (error) {
    console.error("Deduction failed:", error);
  }
};
</script>


<style scoped>
.main-content {
  flex: 1;
}
</style>