<template>
  <div class="request-container">
    <div class="logo-section p-4">
      <h1 class="logo-text">Gusto</h1>
    </div>
    <div class="field-container">
      <div class="request-header">
        <h1><b>Reset Password</b></h1>
        <p>Reset Password Please enter the email address you’d like your password reset information sent to</p>
      </div>
      <div id="email-field">
        <form @submit.prevent="requestLink" id="userform">
            <div class="label-input-wrap">
                <label for="">Email</label>
                <input type="text" id="email" v-model="email" placeholder="">
            </div>
            <div class="back-to-login">
              <RouterLink to="/login">Back to Login</RouterLink>
            </div>
            <p class="error-msg" v-if="errorMsg">{{ errorMsg }}</p>
            <p class="success-msg" v-else>{{ successMsg }}</p>
            <div class="d-grid gap-2 col-6 mx-auto">
              <button id="request-link-button" class="btn" type="submit" :disabled="!email">Request Reset Link</button>
            </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { getAuth, sendPasswordResetEmail } from "firebase/auth";

const email = ref("");
const errorMsg = ref("");
const successMsg = ref("");

const requestLink = async () => {
  errorMsg.value = "";
  successMsg.value = "";

  const auth = getAuth();

  const actionCodeSettings = {
    url: "http://localhost:5173/reset",
    handleCodeInApp: false,
  };

  sendPasswordResetEmail(auth, email.value, actionCodeSettings)
    .then((data) => {
      successMsg.value = "Password reset email sent. Please check your inbox.";
    })
    .catch((error) => {
      console.log(error.code);
      switch (error.code) {
        case "auth/invalid-email":
          errorMsg.value = "Invalid email format.";
          break;
        default:
          errorMsg.value = "Unable to send reset email.";
      }
    })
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

.request-container {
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

.request-header {
  margin: 5% 0% 0% 7.5%;
  color: $clay;
}

#email-field {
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
  width: 100px;
  font-size: 1.25em;
  font-weight: bold;
  color: $darker-grey;
  text-align: left;
  margin-right: 1em;
}

.label-input-wrap input {
  width: 20em;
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
  margin-top: 4.5em;
}

.button-container {
  display: flex;
  gap: 1em;
}

#request-link-button {
  background-color: $green;
  color: $black;
  font-size: 1.5em;
  font-weight: bold;
  border-radius: 1.5em 1.5em;
  margin-top: 0.5em;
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

.error-msg,
.success-msg {
  width: 100%;
  min-height: 1.5em;
  font-size: 1em;
  text-align: center;
  margin-bottom: -0.25em;
}

.error-msg {
  color: color.adjust($red, $lightness: -20%);
}

.success-msg {
  color: color.adjust($gusto-green, $lightness: -20%);
}
</style>