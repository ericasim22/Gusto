<template>
  <div class="dashboard-section">
    <div class="dashboard-mainTitle">Dashboard</div>
    <div class="chart-card">
      <h2 class="chart-title">Food Category Distribution</h2>
      <pie-chart
        :data="categoryData"
        :donut="true"
        :legend="true"
        :height="'250px'"
      />
    </div>

    <div class="chart-card">
      <h2 class="chart-title">Food Waste Trends</h2>
      <line-chart
        :data="wasteTrendData"
        :points="true"
        :curve="false"
        :height="'250px'"
      />
    </div>
  </div>
</template>

<script>
import firebaseApp from '../firebase.js';
import {getFirestore} from "firebase/firestore";
export default {
  name: "Dashboard",
  data() {
    return {
      categoryData: [
        ["Dairy", 20],
        ["Meat", 18],
        ["Veg", 25],
        ["Fruits", 15],
        ["Grains", 22]
      ],
      wasteTrendData: [
        ["Mon", 12],
        ["Tue", 9],
        ["Wed", 14],
        ["Thu", 8],
        ["Fri", 11],
        ["Sat", 6],
        ["Sun", 10]
      ]
    };
  }
};
</script>

<style lang="scss" scoped>
.dashboard-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.dashboard-mainTitle {
  display: inline-block;
  align-self: flex-start;
  background-color: $green;
  color: $black;
  font-weight: 700;
  font-size: 20px;
  padding: 10px 26px;
  border-radius: 999px;
  margin-bottom: -8px;
}

.chart-card {
  width: 100%;
  box-sizing: border-box;
  background-color: $light-beige;
  border-radius: 22px;
  padding: 20px;
}

.chart-title {
  font-size: 18px;
  font-weight: 700;
  color: $black;
  margin: 0 0 16px 0;
}
</style>