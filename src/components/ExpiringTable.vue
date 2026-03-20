<template>
    <div class="expiring-section">
      <div class="section-pill">Expiring / Expired</div>

      <div class="table-card">
        <table class="expiry-table">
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
                expired: item.daysToExpiry <= 0,
                warning: item.daysToExpiry > 0
              }"
            >
              <td>{{ item.name }}</td>
              <td>{{ item.quantity }}</td>
              <td>
                {{ item.daysToExpiry <= 0 ? 'Expired' : item.daysToExpiry }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
</template>

<script>
import firebaseApp from '../firebase.js';
import {getFirestore} from "firebase/firestore";
export default {
  name: "ExpiringTable",
  data() {
    return {
      ExpiringItems: [
        { id: 1, name: "Eggs", quantity: 4, daysToExpiry: 0 },
        { id: 2, name: "Milk", quantity: 2, daysToExpiry: 4 },
        { id: 3, name: "Cauliflower", quantity: 5, daysToExpiry: 7 }
      ]
    };
  }
};
</script>

<style lang="scss" scoped>

.expiring-section {
  width: 100%;
}

.section-pill {
  display: inline-block;
  background-color: $red;
  font-weight: 700;
  font-size: 20px;
  padding: 10px 26px;
  border-radius: 999px;
  margin-bottom: 14px;
}

.table-card {
  background-color: $light-beige;
  border-radius: 22px;
  padding: 18px 20px;
  width: 380px;
}

.expiry-table {
  width: 100%;
  border-collapse: collapse;
}

.expiry-table th {
  text-align: left;
  font-size: 16px;
  font-weight: 700;
  color: $black;
}

.expiry-table td {
  font-size: 15px;
  font-weight: 600;
  padding: 8px 0;
}

.expiry-table tbody tr.expired td {
  color: $red;
}

.expiry-table tbody tr.warning td {
  color: $yellow;
}

.expiry-table td:nth-child(2),
.expiry-table td:nth-child(3) {
  text-align: center;
}

.expiry-table th:nth-child(2),
.expiry-table th:nth-child(3) {
  text-align: center;
}
</style>

