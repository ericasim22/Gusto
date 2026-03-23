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
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';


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

onMounted(() => {
  const pantryCollection = collection(db, 'pantry');

  onSnapshot(pantryCollection, (snapshot) => { // auto update pantryItems whenever database changes
  pantryItems.value = snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id, 
      name: data.name || 'Unnamed Item',
      subItems: data.subItems || [],
      ...data
      };
    });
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
  const parent = pantryItems.value.find(p => 
    p.subItems.some(sub => sub.id === selectedItem.value.id)
  );

  if (parent) {
    // filter deleted item
    const remainingSubItems = parent.subItems.filter(
      sub => sub.id !== selectedItem.value.id
    );

    // update firestore with the new array
    const docRef = doc(db, 'pantry', parent.id);
    await updateDoc(docRef, { subItems: remainingSubItems });
  }
  
  showDeleteModal.value = false;
};
</script>


<style scoped>
.main-content {
  flex: 1;
}
</style>