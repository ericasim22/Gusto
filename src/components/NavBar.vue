<template>
  <div class="sidebar d-flex flex-column flex-shrink-0">
    <div class="logo-section p-4">
      <h1 class="logo-text">Gusto</h1>
    </div>
    
    <ul class="nav nav-pills flex-column mb-auto">
      <li class="nav-item">
        <RouterLink to="/" class="nav-link">Home</RouterLink>
      </li>
      <li class="nav-item">
        <RouterLink to="/pantry" class="nav-link">My Pantry</RouterLink>
      </li>
      <li class="nav-item">
        <RouterLink to="/add" class="nav-link">Add Items</RouterLink>
      </li>
      <li class="nav-item">
        <RouterLink to="/recipes" class="nav-link">Recipes</RouterLink>
      </li>
      <li class="nav-item">
        <RouterLink to="/settings" class="nav-link">Settings</RouterLink>
      </li>
    </ul>
  </div>
</template>

<style lang="scss" scoped>
.sidebar {
  width: 250px;
  height: 100vh;
  background-color: $clay;
  color: $true-white;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1000;
}

.logo-text {
  color: $gusto-green;
  font-weight: bold;
  font-size: 2.5rem;
}

.nav-link {
  color: $tan !important;
  padding: 1.5rem 2rem;
  font-weight: 500;
  border-radius: 0;
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: $true-white;
}

.router-link-active {
  background-color: $terracotta !important;
  color: white !important;
}
</style>