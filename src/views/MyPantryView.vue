<template>
    <main class="main-content">
      <MyPantry 
        :items="pantryItems"
        @open-edit="openEditModal" 
        @open-delete="openDeleteModal" 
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
import MyPantry from '../components/MyPantry.vue';
import EditItem from '../components/EditItem.vue';
import RemoveItem from '../components/RemoveItem.vue';
import { db } from '../firebase';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, doc, updateDoc, addDoc, deleteDoc, Timestamp } from 'firebase/firestore';


const getExpiryDetails = (expiryDateString) => {
  if (!expiryDateString || expiryDateString === 'X') {
    return { days: 'N/A', status: 'grey' };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(expiryDateString);
  expiry.setHours(0, 0, 0, 0);

  const diffTime = expiry - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let statusColor = 'green';
  if (diffDays <= 0) {
    statusColor = 'red';    // Expired or expiring today
  } else if (diffDays <= 3) {
    statusColor = 'yellow'; // Expiring soon (1 to 3 days)
  }

  return { days: diffDays, status: statusColor };
};

// Initialise empty array
const pantryItems = ref([]);
const auth = getAuth();

onMounted(() => {
onAuthStateChanged(auth, (user) => {
    if (user) {
      const pantryCollection = collection(db, `users/${user.uid}/pantryItems`);

      onSnapshot(pantryCollection, (snapshot) => {
        const rawItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const grouped = {};
        
        rawItems.forEach(item => {
          const name = item.itemName;
          
          if (!grouped[name]) {
            grouped[name] = { id: name, name: name, expanded: true, subItems: [] };
          }

          const pDate = item.purchaseDate.toDate().toISOString().split('T')[0];
          const eDate = item.expiryDate.toDate().toISOString().split('T')[0];
          const { days, status } = getExpiryDetails(eDate);

          grouped[name].subItems.push({
            id: item.id, 
            qty: item.quantity,
            unit: item.unit,
            purchase: pDate,
            expiry: eDate,
            days: days,
            status: status,
            category: item.category 
          });
        });

        pantryItems.value = Object.values(grouped);
      });
    }
  });
});

const showEditModal = ref(false);
const showDeleteModal = ref(false);
const selectedItem = ref(null);

const openEditModal = (item) => {
  selectedItem.value = { ...item }; 
  showEditModal.value = true;
};

const openDeleteModal = (item) => {
  selectedItem.value = item;
  showDeleteModal.value = true;
};

const handleSave = async (updatedItemData) => {
  // finding parent
  const parent = pantryItems.value.find(p => 
    p.subItems.some(sub => sub.id === updatedItemData.id)
  );
  
  if (parent) {
    const expiryDetails = getExpiryDetails(updatedItemData.expiry);
    
    // create new, updated subItems array
    const updatedSubItems = parent.subItems.map(sub => 
      sub.id === updatedItemData.id 
        ? { ...updatedItemData, days: expiryDetails.days, status: expiryDetails.status }
        : sub
    );

    // updated array send firestore
    const docRef = doc(db, 'pantry', parent.id);
    await updateDoc(docRef, { subItems: updatedSubItems });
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
</script>


<style scoped>
.main-content {
  flex: 1;
}
</style>