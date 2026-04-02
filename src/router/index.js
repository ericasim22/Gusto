import { createRouter, createWebHistory } from 'vue-router'
import { getAuth, onAuthStateChanged } from "firebase/auth"

import HomePage from '../views/HomePage.vue'
import CreateAccountPage from '../views/CreateAccountPage.vue'
import LoginPage from '../views/LoginPage.vue'
import RequestLinkPage from '@/views/RequestLinkPage.vue'
import ResetPasswordPage from '@/views/ResetPasswordPage.vue'
import MyPantryView from '../views/MyPantryView.vue'
import AddItemsPage from '../views/AddItemsPage.vue'
import RecipesPage from '../views/RecipesPage.vue'
import SettingsPage from '../views/SettingsPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomePage,
      meta: {requiresAuth: true}
    },
    {
      path: '/signup',
      name: 'signup',
      component: CreateAccountPage,
      meta: {hideLayout: true}
    },
    {
      path: '/login',
      name: 'login',
      component: LoginPage,
      meta: {hideLayout: true}
    },
    {
      path: '/request-link',
      name: 'request',
      component: RequestLinkPage,
      meta: {hideLayout: true}
    },
    {
      path: '/reset',
      name: 'reset',
      component: ResetPasswordPage,
      meta: {hideLayout: true}
    },
    {
      path: '/pantry',
      name: 'pantry',
      component: MyPantryView,
      meta: {requiresAuth: true}
    },
    {
      path: '/add',
      name: 'add',
      component: AddItemsPage,
      meta: {requiresAuth: true}
    },
    {
      path: '/recipes',
      name: 'recipes',
      component: RecipesPage,
      meta: {requiresAuth: true}
    },
    {
      path: '/settings',
      name: 'settings',
      component: SettingsPage,
      meta: {requiresAuth: true}
    },
  ]
})

// to identify if user is currently logged in
const getCurrentUser = () => {
  return new Promise((resolve, reject) => {
    const removeListener = onAuthStateChanged(
      getAuth(),
      (user) => {
        removeListener();
        resolve(user);
      },
      reject
    );
  });
};

// only allow logged in users to access features
router.beforeEach(async (to, from, next) => {
  if(to.matched.some((record) => record.meta.requiresAuth)) {
    if(await getCurrentUser()) {
      next();
    } else {
      alert("Login is required.");
      next("/login");
    }
  } else {
    next();
  }
})

export default router