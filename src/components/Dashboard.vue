<template>
  <div class="dashboard-section">
    <div class="dashboard-mainTitle">Dashboard</div>
    <div class="chart-card">
      <h2 class="chart-title">Food Category Distribution</h2>
      <div v-if="categoryData.length > 0">
        <pie-chart
        :data="categoryData"
        :donut="true"
        :legend="true"
        :height="'250px'"
        />
      </div>

      <div v-else class="emptyCategory">
        Your Pantry is empty!
      </div>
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
import {getFirestore, collection, getDocs} from "firebase/firestore";
import { getAuth } from "firebase/auth";

const db = getFirestore(firebaseApp);

export default {
  name: "Dashboard",
  data() {
    return {
      categoryData: [],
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
  },
  methods :{
    normalization(quantity, unit){
      if(unit == 'ml'){
        // to be edited
        return quantity / 250;
      } else if (unit == 'g'){
        // to be edited
        return quantity / 150;
      } else if (unit == 'pcs'){
        // to be edited
        return quantity / 5;
      } else {
        return 0;
      }
    },

    async displayCategoryData() {
      try{
        const auth = getAuth();
        const user = auth.currentUser;
        const pantryDetails = collection(db, "users", user.uid, "pantryItems");
        const allDocuments = await getDocs(pantryDetails);
        
        if (allDocuments.empty){
          this.categoryData = [];
          return;
        }

        let categoryCount = {}
        let totalCount = 0;

        allDocuments.forEach((docs) =>{
          let documentData = docs.data();
          // if category somehow is not stated, then we deemed it as "others"
          let category = documentData.category || "Others";
          let normalizedQuantity = this.normalization(documentData.quantity, documentData.unit);
          if(!(category in categoryCount)){
            categoryCount[category] = normalizedQuantity;
          } else {
            categoryCount[category] += normalizedQuantity;
          }
          totalCount += normalizedQuantity;
        });

        let totalCategory = []

        for (let curCat in categoryCount){
          let curPercentage = Number(((categoryCount[curCat] / totalCount) * 100).toFixed(2));
          totalCategory.push([curCat, curPercentage])
        }
        this.categoryData = totalCategory;
      } catch (error){
        console.log("Error loading category data", error)
        this.categoryData = [];
      }
    },
    
    prev7Days() {
      let days = [];
      for(let x = 6; x >= 0; x--){
        let newDate = new Date();
        newDate.setDate(newDate.getDate() - x);
        days.push(newDate.toLocaleDateString("en-GB", { day: "numeric", month: "short" }));
      }
      return days;
    }
  },

  mounted(){
    this.displayCategoryData();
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

.emptyCategory{
  text-align: center;
  font-size: 20px;
  font-weight: 700;
  padding: 80px 0;
}
</style>