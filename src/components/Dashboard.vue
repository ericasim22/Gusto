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

      <div v-else class="empty">
        Your Pantry is empty!
      </div>
    </div>

    <div class="chart-card">
      <h2 class="chart-title">Food Waste Trends</h2>
      <div v-if="activityTrendData.length > 1">
        <line-chart
          :data="activityTrendData"
          :points="true"
          :curve="false"
          :height="'250px'"
          :legend="true"
        />
      </div>
      <div v-else class="empty">
        No Activity in the Past Week
      </div>
    </div>
  </div>
</template>

<script>
import firebaseApp from '../firebase.js';
import { getFirestore, collection, getDocs } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const db = getFirestore(firebaseApp);

export default {
  name: "Dashboard",
  data() {
    return {
      categoryData: [],
      activityTrendData: []
    };
  },
  methods :{
    normalization(quantity, unit){
      if(unit == 'ml'){
        return quantity / 250;
      } else if (unit == 'g'){
        return quantity / 150;
      } else if (unit == 'pc'){
        return quantity / 1;
      } else if (unit == 'tsp'){
        return quantity / 48;
      } else if (unit == 'tbsp'){
        return quantity / 16;
      } else if (unit == 'cup'){
        return quantity / 1;
      }
    },
    //display distribution of food categories in the pantry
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
    },

    //display trend of wastage and consumption in the past 7 days
    async displayActionTrendData() {
      try{
        const auth = getAuth();
        const user = auth.currentUser;
        const last7DaysArray = this.prev7Days();
        let trendMap = {};
        last7DaysArray.forEach((day) => {
          trendMap[day] = {
            waste: 0,
            consume: 0
          }
        });
        const inventoryLogDetails = collection(db, "users", user.uid, "inventoryLogs");
        const allDocuments = await getDocs(inventoryLogDetails);

        //if whole collection empty
        if (allDocuments.empty){
          this.activityTrendData = [];
          return;
        }

        allDocuments.forEach((docs) =>{
          let logData = docs.data();
          let logDate = logData.dateOfAction.toDate();
          let stringDate = logDate.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
          if(!(stringDate in trendMap)){
            return;
          }
          let normalizedQuantity = this.normalization(logData.quantity, logData.unit);
          if(logData.type == "Wastage"){
            trendMap[stringDate].waste += normalizedQuantity;
          } else if (logData.type == "Consumed"){
            trendMap[stringDate].consume += normalizedQuantity;
          }
        });

        let consumeData = {};
        let wasteData = {};
        let zeroActivity = true;
        last7DaysArray.forEach((day) =>{
          let curConsume = Number(trendMap[day].consume.toFixed(2));
          let curWaste = Number(trendMap[day].waste.toFixed(2));

          if (curConsume != 0 || curWaste != 0){
            zeroActivity = false;
          }
          consumeData[day] = curConsume;
          wasteData[day] = curWaste;
        });
        
        this.activityTrendData = zeroActivity ? [] : [
          { name: "Consumed", data: consumeData },
          { name: "Waste",    data: wasteData   }
        ];
      
      } catch(error){
        console.log("Error loading Activity trend data", error);
        this.activityTrendData = [];
      }
    }
  },

  mounted(){
    this.displayCategoryData();
    this.displayActionTrendData();
  }
};
</script>

<style lang="scss" scoped>
.dashboard-section {
  width: 100%;
}

.dashboard-mainTitle {
  display: inline-block;
  background-color: $green;
  color: $black;
  font-weight: bold;
  font-size: 1.25em;
  padding: 0.75em 1.5em;
  border-radius: 10em;
  margin-bottom: 1em;
}

.chart-card {
  background-color: $tan;
  border-radius: 1em;
  padding: 1em;
  margin-bottom: 2em;
}

.chart-title {
  font-size: 1.25em;
  font-weight: bold;
  color: $black;
  margin-bottom: 1em;
}

.empty{
  text-align: center;
  font-size: 1.25em;
  font-weight: bold;
  padding: 4em 0;
}
</style>