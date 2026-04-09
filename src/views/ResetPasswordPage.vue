<template>
  <div class="reset-container">
    <div class="logo-section p-4">
      <h1 class="logo-text">Gusto</h1>
    </div>
    <div class="field-container">
      <div class="reset-header">
        <h1><b>Set New Password</b></h1>
      </div>
      <div id="reset-fields">
        <form id="userform">
            <div class="label-input-wrap">
                <label for="">New Password</label>
                <input type="password" id="password" v-model="password" placeholder="">
            </div>
            <div class="label-input-wrap">
                <label for="">Confirm New Password</label>
                <input type="password" id="password" v-model="confirmPassword" placeholder="">
            </div>
            <div class="back-to-login">
              <RouterLink to="/login">Back to Login</RouterLink>
            </div>
            <p class="error-msg" v-if="errorMsg">{{ errorMsg }}</p>
            <div class="button-container">
              <div class="d-grid gap-2 col-6 mx-auto">
                <button id="reset-button" @click="reset" class="btn" type="button" :disabled="!password || !confirmPassword || loading">Confirm Changes</button>
              </div>
            </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
  import { ref, onMounted } from "vue";
  import { useRoute, useRouter } from "vue-router";
  import { getAuth, verifyPasswordResetCode, confirmPasswordReset } from "firebase/auth";

  // link var to html component
  const password = ref("");
  const confirmPassword = ref("");
  const errorMsg = ref("");
  const loading = ref(true);
  const route = useRoute();
  const router = useRouter();

  let oobCode = "";

  onMounted(() => {
    const auth = getAuth();
    oobCode = typeof route.query.oobCode === "string" ? route.query.oobCode : "";
    
    if (!oobCode) {
      errorMsg.value = "Invalid reset link.";
      loading.value = false;
      return;
    }

    verifyPasswordResetCode(auth, oobCode)
      .then(() => {
        loading.value = false;
      })
      .catch(() => {
        errorMsg.value = "Reset link is invalid or expired.";
        loading.value = false;
      });
  });

  const reset = () => {
    errorMsg.value = "";

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password.value)) {
      errorMsg.value = "Password must be at least 8 characters with 1 uppercase, lowercase, and a number.";
      return;
    }

    if (password.value !== confirmPassword.value) {
      errorMsg.value = "Passwords do not match.";
      return;
    }

    const auth = getAuth();
    confirmPasswordReset(auth, oobCode, password.value)
      .then(() => {
        setTimeout(() => {
          router.push("/login");
        }, 2000);
      })
      .catch((error) => {
        console.log(error.code);
        switch (error.code) {
          case "auth/expired-action-code":
            errorMsg.value = "Reset link has expired.";
            break;
          case "auth/invalid-action-code":
            errorMsg.value = "Invalid reset link.";
            break;
          default:
            errorMsg.value = "Failed to reset password.";
        }
      });
  };
</script>

<style lang="scss" scoped>
@use "sass:color";

.logo-text {
  color: $gusto-green;
  font-weight: bold;
  font-size: 2.5em;
  text-align: center;
}

.reset-container {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.field-container {
  width: 45em;
  height: 27em;
  background-color: $tan;
  border-radius: 2.5em 2.5em;
}

.reset-header {
  margin: 5% 0% 0% 7.5%;
  color: $clay;
}

#reset-fields {
  display: flex;
  justify-content: center;
}

#userform {
  display: block;
  justify-content: space-between;
  gap: 1em;
  margin-top: 1em;
}

.label-input-wrap {
  display: flex;
  align-items: center;
  margin-bottom: 1.5em;
}

.label-input-wrap label {
  width: 225px;
  font-size: 1.25em;
  font-weight: bold;
  color: $darker-grey;
  text-align: left;
  margin-right: 1em;
}

.label-input-wrap input {
  width: 17.5em;
  max-width: 400px;
  height: 2.5em;
  font-size: 1.25em;
  margin-right: 1em;
  border-radius: 1.5em 1.5em;
  border: solid $dark-grey;
  padding: 0.8em;
}

input:hover {
  transition: box-shadow 0.2s ease-in-out;
  box-shadow: 0.1em 0.1em $dark-grey;
}

.back-to-login {
  width: 100%;
  text-align: right;
  margin-top: 4em;
}

.button-container {
  display: flex;
  gap: 1em;
}

#reset-button {
  background-color: $green;
  color: $black;
  font-size: 1.5em;
  font-weight: bold;
  border-radius: 1.5em 1.5em;
  margin-top: 1.25em;
  transition: background-color 0.2s ease-in-out;

  &:hover {
    filter: brightness(90%);
    transition: all 0.2s ease-in-out;
  }

  &:disabled {
    opacity: 0.5;
    border: 0;
    cursor: not-allowed;
  }
}

.error-msg {
  width: 100%;
  font-size: 1em;
  margin-bottom: -1.5em;
  color: color.adjust($red, $lightness: -20%);
  text-align: center;
}

</style>