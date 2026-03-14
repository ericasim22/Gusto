import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../views/HomePage.vue'
import LoginPage from '../views/LoginPage.vue'
import MyPantryPage from '../views/MyPantryPage.vue'
import AddItemsPage from '../views/AddItemsPage.vue'
import RecipesPage from '../views/RecipesPage.vue'
import SettingsPage from '../views/SettingsPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/login', name: 'login', component: LoginPage },
    { path: '/pantry', name: 'pantry', component: MyPantryPage },
    { path: '/add', name: 'add', component: AddItemsPage },
    { path: '/recipes', name: 'recipes', component: RecipesPage },
    { path: '/settings', name: 'settings', component: SettingsPage },
  ]
})

export default router