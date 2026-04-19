<template>
  <div class="p-4 p-lg-5 home-page">
    <!--home page consists of 2 main sections: expiring table and dashboard, with the dashboard showing food category distribution and food waste trends in the past week-->
    <PageTitle>Home Page</PageTitle>
    <div class="row g-5">
      <div class="col-lg-5">
        <ExpiringTable />
      </div>
      <div class="col-lg-1"></div>
      <div class="col-lg-6">
        <Dashboard />
      </div>
    </div>
  </div>
</template>

<script>
import PageTitle from '@/components/PageTitle.vue';
import ExpiringTable from '@/components/ExpiringTable.vue';
import Dashboard from '@/components/Dashboard.vue';

export default {
  name: "HomeView",
  components: {
    PageTitle,
    ExpiringTable,
    Dashboard
  }
};
</script>

<style lang='scss'scoped>
</style>