<template>
  <div class="login-container">
    <div class="logo-section p-4">
      <h1 class="logo-text">Gusto</h1>
    </div>
    <div class="field-container">
      <div class="login-header">
        <h1><b>Sign In</b></h1>
        <p>New User? <RouterLink to="/signup">Create an account!</RouterLink> </p>
      </div>
      <div id="login-fields">
        <form id="userform">
            <div class="label-input-wrap">
                <label for="">Email</label>
                <input type="text" id="email" v-model="email" placeholder="">
            </div>
            <div class="label-input-wrap">
                <label for="">Password</label>
                <input type="password" id="password" v-model="password" placeholder="">
            </div>
            <div class="reset-link">
              <RouterLink to="/request-link">Reset Password</RouterLink>
            </div>
            <p class="error-msg" v-if="errorMsg">{{ errorMsg }}</p>
            <div class="button-container">
              <div class="d-grid gap-2 col-6 mx-auto">
                <button id="sign-in-button" @click="login" class="btn" type="button" :disabled="!email || !password">Login</button>
              </div>
              <div class="d-grid gap-2 col-6 mx-auto">
                  <button id="sign-in-button" @click="signInWithGoogle" class="btn" type="button">Sign In with Google</button>
              </div>
            </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
  import { ref } from "vue";
  import { useRouter } from "vue-router";
  import { getAuth, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

  // link var to html component
  const email = ref("");
  const password = ref("");
  const errorMsg = ref("");
  const router = useRouter();

  const login = () => {
    errorMsg.value = ""
    const auth = getAuth();

    // sign in with email and password,
    // if inputs by user is correct, route them to <home>,
    // else reflect errorMsg based on errors provided by firebase auth
    signInWithEmailAndPassword(auth, email.value, password.value)
      .then((data) => {
        console.log("Successfully Logged In!");
        router.push("/");
      })
      .catch((error) => {
        console.log(error.code);
        switch(error.code) {
          case "auth/invalid-email":
            errorMsg.value = "Invalid email.";
            break;
          case "auth/invalid-credential":
            errorMsg.value = "Email or password was incorrect.";
            break;
          default:
            errorMsg.value = "Unable to sign in.";
            break;
        }
      })
  }

  const signInWithGoogle = async () => {
    errorMsg.value = ""
    const auth = getAuth();
    const provider = new GoogleAuthProvider();

    await signInWithPopup(auth, provider)
      .then((data) => {
        console.log("Successfully Logged In!");
        router.push("/");
      })
      .catch((error) => {
        switch (error.code) {
          case "auth/popup-closed-by-user":
            errorMsg.value = "Google sign-in popup was closed.";
            break;
          case "auth/popup-blocked":
            errorMsg.value = "Popup was blocked by the browser.";
            break;
          case "auth/cancelled-popup-request":
            errorMsg.value = "Only one popup request is allowed at a time.";
            break;
          default:
            errorMsg.value = "Google sign-in failed.";
            break;
        }
      })
      
  }
</script>

<style lang="scss" scoped>
@use "sass:color";

.logo-text {
  color: $gusto-green;
  font-weight: bold;
  font-size: 2.5em;
  text-align: center;
}

.login-container {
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

.login-header {
  margin: 5% 0% 0% 7.5%;
  color: $clay;
}

#login-fields {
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

  label {
    width: 100px;
    font-size: 1.25em;
    font-weight: bold;
    color: $darker-grey;
    text-align: left;
    margin-right: 1em;
  }

  input {
    width: 20em;
    max-width: 400px;
    height: 2.5em;
    font-size: 1.25em;
    margin-right: 1em;
    border-radius: 1.5em 1.5em;
    border: solid $dark-grey;
    padding: 0.8em;
    outline: none;

    &:hover {
      transition: box-shadow 0.2s ease-in-out;
      box-shadow: 0.1em 0.1em $dark-grey;
    }
  }
}

.reset-link {
  width: 100%;
  text-align: right;
}

.button-container {
  display: flex;
  gap: 1em;
}

#sign-in-button {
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