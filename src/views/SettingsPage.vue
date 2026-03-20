<template>
  <div class="page">
    <PageTitle>Settings Page</PageTitle>
    <button @click="handleSignOut" v-if="isLoggedIn">Sign Out</button>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { getAuth, onAuthStateChanged, signOut } from "firebase/auth";
import PageTitle from '../components/PageTitle.vue';

const isLoggedIn = ref(false);

let auth;

// to check if user is logged in during onMounted state
onMounted(() => {
  auth = getAuth();
  onAuthStateChanged(auth, (user) => {
    if(user) {
      isLoggedIn.value = true;
    } else {
      isLoggedIn.value = false;
    }
  });
});

// sign out user
const handleSignOut = () => {
  signOut(auth).then(() => {
    router.push("/login");
  });
};
</script>