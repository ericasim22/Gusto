<template>
  <div class="sidebar d-flex flex-column flex-shrink-0">
    <div class="logo-section p-4">
      <h1 class="logo-text">Gusto</h1>
    </div>
    
    <ul class="nav flex-column mb-auto">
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
  width: 15em;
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
  font-size: 2.5em;
}

.nav-link {
  color: $tan !important;
  padding: 1.5em 2em;
  font-weight: 500;
  transition: background-color 0.2s ease-in-out;

  &:hover { background-color: rgba($true-white, 0.1); }
}

.router-link-active {
  background-color: $terracotta !important;
  color: white !important;
}
</style>