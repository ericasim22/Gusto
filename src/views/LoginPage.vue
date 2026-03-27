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
        <form @submit.prevent="login" id="userform">
            <div class="labelInputWrap">
                <label for="">Email</label>
                <input type="text" id="email" v-model="email" placeholder="">
            </div>
            
            <div class="labelInputWrap">
                <label for="">Password</label>
                <input type="password" id="password" v-model="password" placeholder="">
            </div>
            <p class="errorMsg" v-if="errorMsg">{{ errorMsg }}</p>
            <div class="d-grid gap-2 col-6 mx-auto">
                <button id="saveButton" class="btn" type="submit" :disabled="!email || !password">Login</button>
            </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
  import { ref } from "vue";
  import { useRouter } from "vue-router";
  import { getAuth, signInWithEmailAndPassword, setPersistence, browserSessionPersistence } from "firebase/auth";

  const email = ref("");
  const password = ref("");
  const router = useRouter();

  // link var to html component
  const errorMsg = ref("");

  const login = async () => {
    errorMsg.value = ""
    const auth = getAuth();

    await setPersistence(auth, browserSessionPersistence);

    // sign in with email and password,
    // if inputs by user is correct, route them to <home>,
    // else reflect errorMsg based on errors provided by firebase auth
    await signInWithEmailAndPassword(auth, email.value, password.value)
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
</script>

<style lang="scss" scoped>
@use "sass:color";

.logo-text {
  color: $gusto-green;
  font-weight: bold;
  font-size: 2.5rem;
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
  border-radius: 40px 40px;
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
  gap: 1rem;
  margin-top: 15px;
}

.labelInputWrap {
  display: flex;
  align-items: center;
  margin-bottom: 1.5em;
}

.labelInputWrap label {
  width: 100px;
  font-size: 1.25em;
  font-weight: bold;
  color: $darker-grey;
  text-align: left;
  margin-right: 1rem;
}

.labelInputWrap input {
  width: 20em;
  max-width: 400px;
  height: 2.5em;
  font-size: 1.25em;
  margin-right: 1rem;
  border-radius: 25px 25px;
  border: solid $dark-grey;
  padding: 0.8em;
}

input:hover {
  box-shadow: 0.1em 0.1em $dark-grey;
}

#saveButton {
  background-color: $green;
  color: $black;
  font-size: 1.5em;
  font-weight: bold;
  border-radius: 30px 30px;
  margin-top: 1.25em;
}

#saveButton:hover {
  background-color: color.adjust($green, $lightness: -10%);
}

#saveButton:disabled {
  opacity: 0.5;
  border: 0;
  cursor: not-allowed;
}

.errorMsg {
  width: 100%;
  font-size: 1em;
  margin-bottom: -1.5em;
  color: color.adjust($red, $lightness: -20%);
  text-align: center;
}

</style>