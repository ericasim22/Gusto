<template>
  <div class="settings-page">
    <div class="settings-header">
      <PageTitle>Profile Settings</PageTitle>
      <button class="edit-btn" @click="toggleEdit">
        {{ isEditing ? 'Save' : 'Edit' }}
      </button>
    </div>

    <div class="two-col">
      <!-- LEFT: Account Details -->
      <div class="settings-section">
        <h2 class="section-title">Account Details</h2>
        <div class="avatar-wrap">
          <div class="avatar">{{ avatarInitial }}</div>
        </div>
        <div class="label-input-wrap">
          <label>Email</label>
          <input type="text" :value="userEmail" disabled />
        </div>
        <a href="#" class="change-password-link" @click.prevent="handleChangePassword">Change Password</a>
      </div>

      <!-- RIGHT: Pantry Preferences -->
      <div class="settings-section">
        <h2 class="section-title">Pantry Preferences</h2>
        <div class="label-input-wrap">
          <label>Expiry Notification (days)</label>
          <input type="number" v-model="expiryDays" :disabled="!isEditing" min="1" max="30" />
        </div>
        <div class="dietary-section">
          <label class="dietary-heading">Dietary Preferences</label>
          <label class="checkbox-label">
            <input type="checkbox" v-model="dietaryPrefs.halal" :disabled="!isEditing" />
            <span :class="{ 'checked': dietaryPrefs.halal }">Halal</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" v-model="dietaryPrefs.vegetarian" :disabled="!isEditing" />
            <span :class="{ 'checked': dietaryPrefs.vegetarian }">Vegetarian</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" v-model="dietaryPrefs.vegan" :disabled="!isEditing" />
            <span :class="{ 'checked': dietaryPrefs.vegan }">Vegan</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" v-model="dietaryPrefs.glutenFree" :disabled="!isEditing" />
            <span :class="{ 'checked': dietaryPrefs.glutenFree }">Gluten Free</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" v-model="dietaryPrefs.dairyFree" :disabled="!isEditing" />
            <span :class="{ 'checked': dietaryPrefs.dairyFree }">Dairy Free</span>
          </label>
        </div>
        <p class="save-msg" v-if="saveMsg">{{ saveMsg }}</p>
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
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import firebaseApp from '../firebase.js';
import PageTitle from '../components/PageTitle.vue';

// Initialize router and Firebase services
const router = useRouter();
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

// State
const userEmail = ref('');
const expiryDays = ref(3);
const dietaryPrefs = ref({ halal: false, vegetarian: false, vegan: false, glutenFree: false, dairyFree: false });
const isEditing = ref(false);
const saveMsg = ref('');
let currentUid = null;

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
        const profileRef = doc(db, 'users', user.uid, 'profile', 'data');
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          const data = snap.data();
          expiryDays.value = data.expiryDays ?? 3;
          dietaryPrefs.value = data.dietaryPrefs || { halal: false, vegetarian: false, vegan: false, glutenFree: false, dairyFree: false };
        }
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
  try {
    const profileRef = doc(db, 'users', currentUid, 'profile', 'data');
    await setDoc(
      profileRef,
      {
        expiryDays: expiryDays.value,
        dietaryPrefs: dietaryPrefs.value,
      },
      { merge: true }
    );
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
  padding: 2rem 2.5rem;
  min-height: 100vh;
  background-color: $white;
}

.settings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.edit-btn {
  background-color: $green;
  color: $black;
  border: none;
  border-radius: 25px;
  padding: 0.5rem 1.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}

.edit-btn:hover {
  background-color: color.adjust($green, $lightness: -15%);
}

.two-col {
  display: flex;
  gap: 2rem;
}

.settings-section {
  flex: 1;
  background-color: $tan;
  border-radius: 20px;
  padding: 1.75rem 2rem;
}

.section-title {
  color: $brown;
  font-weight: bold;
  font-size: 1.2rem;
  margin-bottom: 1rem;
}

.avatar-wrap {
  display: flex;
  justify-content: center;
  margin: 0.5rem 0 1rem 0;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: $gusto-green;
  color: $true-white;
  font-size: 2rem;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
}

.label-input-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  margin-bottom: 1rem;
}

.label-input-wrap label {
  font-size: 1rem;
  font-weight: 600;
  color: $brown;
}

.label-input-wrap input {
  height: 2.4em;
  font-size: 1rem;
  border-radius: 25px;
  border: solid 1px $dark-grey;
  padding: 0 0.8rem;
  background-color: $white;
}

.label-input-wrap input:disabled {
  background-color: $white;
  color: $dark-grey;
}


.label-input-wrap input:hover {
  box-shadow: 0.1em 0.1em $dark-grey;
}

.change-password-link {
  color: $blue;
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: underline;
}

.dietary-section {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.dietary-heading {
  font-size: 1rem;
  font-weight: 600;
  color: $brown;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 1rem;
  color: $clay;
}

.checkbox-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  accent-color: $green;
  cursor: pointer;
}

.checkbox-label span.checked {
  font-weight: 600;
  color: color.adjust($gusto-green, $lightness: -5%);
}


.save-msg {
  color: $gusto-green;
  font-weight: 600;
  font-size: 0.95rem;
  margin: 0.5rem  0 0 0;
}

.logout-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 2rem;
}

.logout-btn {
  background-color: $red;
  color: $black;
  border: none;
  border-radius: 25px;
  padding: 0.5rem  1.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}

.logout-btn:hover {
  background-color: color.adjust($red, $lightness: -10%);
}
</style>
