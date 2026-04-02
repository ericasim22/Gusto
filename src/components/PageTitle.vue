<template>
  <div class="page-title-container mb-4">
    <h1 class="display-4 fw-bold gusto-title">
      <slot>Default Title</slot>
    </h1>
  </div>
</template>

<style lang="scss" scoped>
.page-title-container {
  padding-top: 1em;
}

.gusto-title {
  color: $clay; 
}
</style>