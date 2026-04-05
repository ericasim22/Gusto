<template>
  <div class="p-lg-5 home-page">
    <PageTitle>Home Page</PageTitle>
    <div class = 'layout'>
      <ExpiringTable />
      <Dashboard />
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

.home-page{
  padding: 0 40px 40px 40px;
}
</style>