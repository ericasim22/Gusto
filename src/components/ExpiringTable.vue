<template>
    <div class="expiring-section">
      <div class="expiring-mainTitle">Expiring / Expired</div>

      <div class="table-card">
        <table class="expiry-table" v-if="ExpiringItems.length > 0">
          <thead>
            <tr>
              <th>Item Name</th>
              <th>Quantity</th>
              <th>Days to Expiry</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="item in ExpiringItems"
              :key="item.id"
              :class="{
                expired: item.daysToExpiry < 0,
                warning: item.daysToExpiry >= 0
              }"
            >
              <td>{{ item.itemName }}</td>
              <td>{{ item.quantity }} {{ item.unit }}</td>
              <td>
                {{ item.daysToExpiry < 0 ? 'Expired' : item.daysToExpiry }}
              </td>
            </tr>
          </tbody>
        </table>
        <div v-else class="emptyTable">
          No Expiring Items
        </div>
      </div>
    </div>
</template>

<script>
import firebaseApp from '../firebase.js';
import { getFirestore, collection, getDocs, getDoc, doc, query, orderBy, limit } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getDaysToExpiry, isExpired, isExpiringSoon } from '@/utils/dateToExpiry.js';

const db = getFirestore(firebaseApp);

export default {
  name: "ExpiringTable",
  
  data() {
    return {
      ExpiringItems: [],
      topKItems: 10,
      getLimit: 20,
    };
  },

  methods: {
    //calculate days to expiry for each item and filter out items that are expired or expiring within the user's threshold, then sort by expiry date and limit to top K results
    async displayExpiring() {
      try{
        const auth = getAuth();
        const user = auth.currentUser;
        const userDoc = doc(db, "users", user.uid)
        const userDetails = await getDoc(userDoc);
        const threshold = userDetails.data().expiryAlert;
        const pantryDetails = collection(db, "users", user.uid, "pantryItems");
        const allDocuments = await getDocs(query(pantryDetails, orderBy("expiryDate", "asc"), limit(this.getLimit)));

        let currentItems = []

        allDocuments.forEach((docs) => {
          let documentData = docs.data();
          let daysToExpiry = getDaysToExpiry(documentData.expiryDate.toDate());
          let expired = isExpired(documentData.expiryDate.toDate());
          let isExpiring = isExpiringSoon(documentData.expiryDate.toDate(), threshold);
          if (expired || isExpiring) {
            currentItems.push({
              id: docs.id,
              itemName: documentData.itemName,
              quantity: documentData.quantity,
              unit: documentData.unit,
              daysToExpiry: daysToExpiry
            });
          }
        });

        this.ExpiringItems = currentItems.slice(0,this.topKItems);
      } catch (error) {
        console.log("Error Displaying", error);
        this.ExpiringItems = [];
      }
    }
  },

  mounted(){
    this.displayExpiring();
  }
}

</script>

<style lang="scss" scoped>

.expiring-section {
  min-width: 18em;
  width: 100%;
}

.expiring-mainTitle {
  display: inline-block;
  background-color: $red;
  font-weight: bold;
  font-size: 1.25em;
  padding: 0.75em 1.5em;
  border-radius: 10em;
  margin-bottom: 1em;
}

.table-card {
  min-width: 18em;
  width: 100%;
  background-color: $tan;
  border-radius: 1em;
  padding: 1em;
}

.expiry-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0 0.5em;
}

.expiry-table th {
  text-align: left;
  font-size: 1em;
  font-weight: bold;
  color: $black;
  width: 33.33%;
  padding: 0 0.5em;
}

.expiry-table td {
  font-size: 1em;
  font-weight: 600;
  padding: 0.5em;
}

.expiry-table tbody tr td:first-child {
  border-top-left-radius: 0.5em;
  border-bottom-left-radius: 0.5em;
}

.expiry-table tbody tr td:last-child {
  border-top-right-radius: 0.5em;
  border-bottom-right-radius: 0.5em;
}

.expiry-table tbody tr.expired td {
  color: $brown;
  background-color: $red;
}

.expiry-table tbody tr.warning td {
  color: $brown;
  background-color: $light-yellow;
}

.expiry-table td:nth-child(2),
.expiry-table td:nth-child(3),
.expiry-table th:nth-child(2),
.expiry-table th:nth-child(3) {
  text-align: center;
}

.emptyTable {
  text-align: center;
  font-size: 1.25em;
  font-weight: bold;
  padding: 2em 0;
}
</style>

