<template>
  <div class="p-4 p-lg-5 settings-page">
    <div class="settings-header">
      <PageTitle>Profile Settings</PageTitle>
      <button class="edit-btn" @click="toggleEdit">
        {{ isEditing ? 'Save' : 'Edit' }}
      </button>
    </div>

    <div class="row g-4">
      <div class="col-lg-6">
        <AccountDetails
          :userEmail="userEmail"
          :avatarInitial="avatarInitial"
          @change-password="handleChangePassword"
        />
      </div>
      <div class="col-lg-6">
        <PantryPreferences
          v-model:expiryDays="expiryDays"
          v-model:selectedDietary="selectedDietary"
          :dietaryOptions="dietaryOptions"
          :isEditing="isEditing"
          :saveMsg="saveMsg"
          :isSaveMsgError="isSaveMsgError"
        />
      </div>
    </div>

    <div class="logout-wrap">
      <button class="logout-btn" @click="handleSignOut">Logout</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { getAuth, onAuthStateChanged, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import firebaseApp from '../firebase.js';
import PageTitle from '../components/PageTitle.vue';
import AccountDetails from '../components/AccountDetails.vue';
import PantryPreferences from '../components/PantryPreferences.vue';

// Initialize router and Firebase services
const router = useRouter();
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

// State
const userEmail = ref('');
const expiryDays = ref(3);
const isEditing = ref(false);
const saveMsg = ref('');
const isSaveMsgError = ref(false);
let currentUid = null;

// If this list is updated, it must also be updated in RecipesPage.vue
const dietaryOptions = ['Halal', 'Vegetarian', 'Vegan', 'No Gluten', 'No Nuts', 'No Dairy', 'No Shellfish', 'No Soy'];
const selectedDietary = ref([]);

// Compute first letter of email for avatar
const avatarInitial = computed(() => {
  return userEmail.value ? userEmail.value[0].toUpperCase() : '?';
});

// Load user profile from Firestore on mount
onMounted(() => {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUid = user.uid;
      userEmail.value = user.email;
      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          expiryDays.value = userSnap.data().expiryAlert ?? 7;
          selectedDietary.value = userSnap.data().dietaryPrefs ?? [];
        }
        //const profileRef = doc(db, 'users', user.uid, 'profile', 'data');
        //const snap = await getDoc(profileRef);
        //if (snap.exists()) {
        //  selectedDietary.value = snap.data().dietaryPrefs || [];
        //}
      } catch (error) {
        console.error('Error loading profile:', error);
      }
    }
  });
});

// Toggle between view and edit mode
const toggleEdit = async () => {
  if (isEditing.value) {
    const success = await saveProfile();
    if (success) isEditing.value = false;
  } else {
    isEditing.value = true;
    saveMsg.value = '';
  }
};

// Save dietary prefs and expiry days to Firestore
const saveProfile = async () => {
  if (!currentUid) return false;
  if (Number(expiryDays.value) === 0) {
    isSaveMsgError.value = true;
    saveMsg.value = 'Expiry days cannot be 0.';
    setTimeout(() => { saveMsg.value = ''; isSaveMsgError.value = false; }, 2000);
    return false;
  }
  try {
    const userRef = doc(db, 'users', currentUid);
    await setDoc(userRef, {
      expiryAlert: expiryDays.value,
      dietaryPrefs: selectedDietary.value
    },
    { merge: true });
    //await updateDoc(userRef, { expiryAlert: expiryDays.value });
    //const profileRef = doc(db, 'users', currentUid, 'profile', 'data');
    //await setDoc(profileRef, { dietaryPrefs: selectedDietary.value }, { merge: true });
    saveMsg.value = 'Saved!';
    setTimeout(() => { saveMsg.value = ''; }, 2000);
    return true;
  } catch (error) {
    console.error('Error saving profile:', error);
    saveMsg.value = 'Error saving. Please try again.';
    setTimeout(() => { saveMsg.value = ''; }, 3000);
    return false;
  }
};

// Send password reset email to current user
const handleChangePassword = () => {
  if (!userEmail.value) return;
  sendPasswordResetEmail(auth, userEmail.value).then(() => {
    saveMsg.value = 'Password reset email sent!';
    setTimeout(() => { saveMsg.value = ''; }, 3000);
  }).catch((error) => {
    console.error('Error sending password reset:', error);
  });
};

// Sign out and redirect to login
const handleSignOut = () => {
  signOut(auth).then(() => {
    router.push('/login');
  }).catch((error) => {
    console.error('Error signing out:', error);
  });
};
</script>

<style lang="scss" scoped>
@use "sass:color";

.settings-page {
  padding: 2em 2.5em;
  background-color: $white;
}

.settings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2em;
}

.edit-btn {
  background-color: $green;
  color: $black;
  border: none;
  border-radius: 10em;
  padding: 0.5em 1.5em;
  font-size: 1em;
  font-weight: bold;
  cursor: pointer;
  
  &:hover {
    filter: brightness(90%);
    transition: all 0.2s ease-in-out;
  }
}

.logout-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 2em;
}

.logout-btn {
  background-color: $red;
  color: $black;
  border: none;
  border-radius: 10em;
  padding: 0.5em 1.5em;
  font-size: 1em;
  font-weight: bold;
  cursor: pointer;

  &:hover {
    filter: brightness(90%);
    transition: all 0.2s ease-in-out;
  }
}
</style>
