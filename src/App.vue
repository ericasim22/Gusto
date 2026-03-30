<template>
  <!-- hide navbar for certain features where needed -->
  <div v-if="!$route.meta.hideLayout" class="app-container d-flex">
    <NavBar />

    <main class="content-area flex-grow-1">
      <RouterView />
    </main>
  </div>

  <RouterView v-else />

  <InactivityPopUp v-if="showWarning" :countdown="warningCountdown" />
</template>

<script>
import { RouterLink, RouterView } from 'vue-router'
import NavBar from './components/NavBar.vue';
import InactivityPopUp from './components/InactivityPopUp.vue';
import { getAuth, signOut, onAuthStateChanged } from 'firebase/auth';

const activityEvents = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];

const warningDuration = 59 * 60 * 1000;   // set 59 to 25
const timeoutDuration = 60 * 60 * 1000;   // set first 60 to 30
<<<<<<< HEAD
=======
const warningToLogoutDuration = timeoutDuration - warningDuration;
>>>>>>> 7b95ea9
export default{
  name: 'App',
  components: {NavBar, InactivityPopUp},

  data(){
    return{
      auth: getAuth(),
      warningTimer: null,
      logoutTimer: null,
      unsubscribeAuth: null,
      showWarning: false,
      warningCountdown: 0,
      countdownInterval: null
    }
  },
  methods: {
    clearTimers() {
      clearTimeout(this.warningTimer)
      clearTimeout(this.logoutTimer)
      clearInterval(this.countdownInterval)
      this.showWarning = false
      this.warningCountdown = 0
    },

    startInactivityTimers() {
      this.clearTimers()
      this.warningTimer = setTimeout(() => {
        this.warningCountdown = Math.ceil(warningToLogoutDuration / (60 * 1000));
        this.showWarning = true;
        this.countdownInterval = setInterval(() => {
          this.warningCountdown -= 1;
          if (this.warningCountdown <= 0) clearInterval(this.countdownInterval);
        }, 60 * 1000);
      }, warningDuration);
      this.logoutTimer = setTimeout(() => {
        this.userLogOut()
      }, timeoutDuration);
    },

    resetInactivity() {
      this.startInactivityTimers();
    },

    async userLogOut() {
      try{
        const auth = getAuth();
        this.clearTimers();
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