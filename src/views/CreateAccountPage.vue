<template>
  <div class="signup-container">
    <div class="logo-section p-4">
      <h1 class="logo-text">Gusto</h1>
    </div>
    <div class="field-container">
      <div class="signup-header">
        <h1><b>Create An Account</b></h1>
      </div>
      <div id="signup-fields">
        <form @submit.prevent="register" id="userform">
            <div class="labelInputWrap">
                <label>Email</label>
                <input type="text" id="email" v-model="email" placeholder="">
            </div> 

            <div class="labelInputWrap">
                <label>Password</label>
                <input type="password" id="password" v-model="password" placeholder="">
            </div>

            <div class="labelInputWrap">
                <label>Confirm Password</label>
                <input type="password" id="confirmpassword" v-model="confirmPassword" placeholder="">
            </div>
            <div class="back-to-login">
              <RouterLink to="/login">Back to Login</RouterLink>
            </div>
            <p class="error-msg" v-if="errorMsg">{{ errorMsg }}</p>
            <div class="d-grid gap-2 col-6 mx-auto">
                <button id="sign-up-button" class="btn" type="submit" :disabled="!email || !password || !confirmPassword">Sign Up</button>
            </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
  import { ref } from "vue";
  import { useRouter } from "vue-router";
  import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
  import { getFirestore, doc, setDoc, Firestore } from "firebase/firestore";
  import { computed } from "vue";

  const email = ref("");
  const password = ref("");
  const confirmPassword = ref("");
  const errorMsg = ref("");
  const router = useRouter();

  const register = () => {
    errorMsg.value = ""
    // password confirmation check
    if(password.value !== confirmPassword.value) {
      errorMsg.value = "Passwords do not match.";
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password.value)) {
      errorMsg.value = "Password must be at least 8 characters with 1 uppercase, lowercase, and a number.";
      return;
    }

    const auth = getAuth();
    const db = getFirestore();

    // create user account with email and password,
    // if user inputs credentials that are valid, route them to <home>
    // else reflect errorMsg based on errors provided by firebase auth
    createUserWithEmailAndPassword(auth, email.value, password.value)
      .then(async (data) => {
        console.log("Successfully registered!");
        const user = data.user;

        await setDoc(doc(db, "users", user.uid), {
          email: user.email,
          expiryAlert: 7,
          dietaryPreference: {
            halal: false,
            vegetarian: false,
            vegan: false,
            glutenFree: false,
            dairyFree: false
          }
        });
        router.push("/");
      })
      .catch((error) => {
        console.log(error.code);
        switch(error.code) {
          case "auth/invalid-email":
            errorMsg.value = "Invalid email.";
            break;
          case "auth/email-already-in-use":
            errorMsg.value = "An account with that email already exists.";
            break;
          default:
            errorMsg.value = "Invalid email and/or password.";
        }
      });
  };
</script>

<style lang="scss" scoped>
@use "sass:color";

.logo-text {
  color: $gusto-green;
  font-weight: bold;
  font-size: 2.5rem;
  text-align: center;
}

.signup-container {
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

.signup-header {
  margin: 5% 0% 0% 7.5%;
  color: $clay;
}

#signup-fields {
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
  margin-bottom: 1em;
}

.labelInputWrap label {
  width: 9em;
  font-size: 1.25em;
  font-weight: bold;
  color: $darker-grey;
  text-align: left;
  margin-right: 1rem;
}

.labelInputWrap input {
  width: 20em;
  height: 2.5em;
  font-size: 1.25em;
  border-radius: 25px 25px;
  border: solid $dark-grey;
}

input:hover {
  transition: box-shadow 0.2s;
  box-shadow: 0.1em 0.1em $dark-grey;
}

.back-to-login {
  width: 100%;
  text-align: right;
}

#sign-up-button {
  background-color: $green;
  color: $black;
  font-size: 1.5em;
  font-weight: bold;
  border-radius: 30px 30px;
  margin-top: 1.25em;
  transition: background-color 0.2s;

  &:hover {
    background-color: color.adjust($green, $lightness: -10%);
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