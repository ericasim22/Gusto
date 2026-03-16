<script>
import ExpiringTable from '@/components/ExpiringTable.vue';
import Dashboard from '@/components/Dashboard.vue';
export default {
  name: "HomeView",
  components: {
    ExpiringTable,
    Dashboard
  }
};

</script>

<template>
  <h1>Home Page</h1>
  <div class="home-page">
    <div class = 'layout'>
      <ExpiringTable />
      <Dashboard />
    </div>
  </div>
</template>

<style lang='scss'scoped>
.layout{
  display: grid;
  grid-template-columns: 0.9fr 1.6fr;
  gap: 40px;
  align-items: start;
}

.layout > *{
  flex: 1;
  min-width: 0;
}

h1{
  font-size: 48px;
  font-weight: 800;
  color: $clay;
  margin: 40px;

}

.home-page{
  padding: 0 40px 40px 40px;
}
</style>