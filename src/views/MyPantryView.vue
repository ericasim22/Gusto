<template>
  <div class="app-layout">
    <NavBar />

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
  </div>
</template>

<script setup>
import { ref } from 'vue';
import NavBar from '../components/NavBar.vue';
import MyPantry from '../components/MyPantry.vue';
import EditItem from '../components/EditItem.vue';
import RemoveItem from '../components/RemoveItem.vue';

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

// Mock data placeholder
const pantryItems = ref([
  {
    id: 1, name: 'Milk', totalQty: '', purchaseDate: '', expiryDate: '', daysToExpiry: '', status: '', expanded: false,
    subItems: [
      { id: 11, qty: '1 L', purchase: '2026-03-01', expiry: '2026-03-15', days: '1', status: 'yellow' },
      { id: 12, qty: '2 L', purchase: '2026-03-05', expiry: '2026-03-20', days: '6', status: 'green' }
    ]
  },
  {
    id: 2, name: 'Broccoli', totalQty: '5 PC', purchaseDate: '2026-03-10', expiryDate: '2026-03-14', daysToExpiry: '1', status: 'yellow', expanded: false,
    subItems: []
  },
  {
    id: 3, name: 'Cauliflower', totalQty: '6 PC', purchaseDate: '2026-03-12', expiryDate: '2026-03-25', daysToExpiry: '11', status: 'green', expanded: false,
    subItems: []
  }
]);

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

const handleSave = (updatedItemData) => {
  pantryItems.value.forEach(parent => {
    const index = parent.subItems.findIndex(sub => sub.id === updatedItemData.id);
    if (index !== -1) {
      const expiryDetails = getExpiryDetails(updatedItemData.expiry);
      
      parent.subItems[index] = { 
        ...updatedItemData,
        days: expiryDetails.days,
        status: expiryDetails.status
      };
    }
  });
  showEditModal.value = false;
};

const handleConfirmDelete = () => {
  pantryItems.value.forEach(parent => {
    parent.subItems = parent.subItems.filter(sub => sub.id !== selectedItem.value.id);
  });
  showDeleteModal.value = false;
};
</script>


<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background-color: #FDFDFD;
}

.main-content {
  flex: 1;
}
</style>