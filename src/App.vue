<template>
  <!-- hide navbar for certain features where needed -->
  <div v-if="!$route.meta.hideLayout" class="app-container d-flex">
    <NavBar />

    <main class="content-area flex-grow-1">
      <RouterView />
    </main>
  </div>

  <RouterView v-else />
  <InactivityPopUp v-if="showWarning" :countdown = "remainingTime" @stay="stayLoggedIn" @logout="userLogOut"></InactivityPopUp>
</template>

<script>
import { RouterLink, RouterView } from 'vue-router'
import NavBar from './components/NavBar.vue';
import { getAuth, signOut, onAuthStateChanged } from 'firebase/auth';
import InactivityPopUp from './components/InactivityPopUp.vue';

const activityEvents = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];

const warningDuration = 1 * 60 * 1000;   // set 59 to 25
const timeoutDuration = 2 * 60 * 1000;   // set first 60 to 30
export default{
  name: 'App',
  components: {NavBar, InactivityPopUp},

  data(){
    return{
      auth: getAuth(),
      warningTimer: null,
      logoutTimer: null,
      showWarning: false,
      remainingTime: (timeoutDuration - warningDuration) / (1000 * 60),
      unsubscribeAuth: null
    }
  },
  methods: {
    clearTimers() {
      clearTimeout(this.warningTimer)
      clearTimeout(this.logoutTimer)
    },

    startInactivityTimers() {
      this.clearTimers()
      this.warningTimer = setTimeout(() => {
        this.showWarning = true
      }, warningDuration);
      this.logoutTimer = setTimeout(() => {
        this.userLogOut()
      }, timeoutDuration);
    },

    resetInactivity() {
      this.showWarning = false;
      this.startInactivityTimers();
    },

    stayLoggedIn() {
      this.resetInactivity();
    },

    async userLogOut() {
      try{
        const auth = getAuth();
        this.clearTimers();
        this.showWarning = false;
        await signOut(auth);
        this.$router.push('/login');
      } catch (error){
        console.log("Error signing out", error);
      }
    },

    startTracking(){
      activityEvents.forEach((curEvent) => {
        window.addEventListener(curEvent, this.resetInactivity)
      })
      this.startInactivityTimers();
    },

    stopTracking() {
      activityEvents.forEach((curEvent) => {
        window.removeEventListener(curEvent, this.resetInactivity);
    })
    this.clearTimers();
  }
},
  mounted() {
    this.unsubscribeAuth = onAuthStateChanged(this.auth, (user) => {
      if (user) {
        this.startTracking()
      } else {
        this.stopTracking()
      }
    })
  },
  beforeUnmount() {
    this.stopTracking()
    if (this.unsubscribeAuth) {
      this.unsubscribeAuth()
  }
}
}





</script>

<style scoped>
.content-area {
  margin-left: 250px;
  min-height: 100vh;
  background-color: #ffffff;
}
</style>