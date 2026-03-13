<template>
  <nav class="navbar">
    <div class="logo">PantryPal</div>
    <div class="links">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/pantry">My Pantry</RouterLink>
      <RouterLink to="/add">Add Items</RouterLink>
      <RouterLink to="/recipes">Recipes</RouterLink>
      <RouterLink to="/login" class="login-btn">Login</RouterLink>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background-color: #333;
  color: white;
}
.links a {
  color: white;
  text-decoration: none;
  margin-left: 15px;
}
.links a.router-link-active {
  color: #42b983; /* Green highlight for active page */
  border-bottom: 2px solid #42b983;
}
.login-btn {
  background: #42b983;
  padding: 5px 15px;
  border-radius: 4px;
}
</style>