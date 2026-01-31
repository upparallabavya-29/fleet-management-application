# 🧪 simple Testing Guide for Fleet Management API

This guide will help you test every feature of your application step-by-step.

## 🛠️ Prerequisites
1.  **Node.js** installed.
2.  **Supabase** project set up and tables created (using the SQL provided).
3.  **API Client**: We recommend using an extension like **Thunder Client** (VS Code) or **Postman**.

---

## 🚀 Step 1: Start the Server
1.  Open your terminal in VS Code.
2.  Run the following command:
    ```bash
    node index.js
    ```
3.  You should see: `Server is running on port 3000`.

---

## 📝 Step 2: Test Endpoints

### 1️⃣ User Signup (Create 3 Users)
URL: `http://localhost:3000/users/signup`
Method: `POST`

**Request 1 (Owner):**
```json
{
  "name": "Owner Bob",
  "email": "owner@test.com",
  "password": "123",
  "role": "owner"
}
```
*Hit Send. Copy the `id` from the response (we'll call this `OWNER_ID`).*

**Request 2 (Driver):**
```json
{
  "name": "Driver Dave",
  "email": "driver@test.com",
  "password": "123",
  "role": "driver"
}
```
*Hit Send. Copy the `id` (we'll call this `DRIVER_ID`).*

**Request 3 (Customer):**
```json
{
  "name": "Customer Alice",
  "email": "customer@test.com",
  "password": "123",
  "role": "customer"
}
```
*Hit Send. Copy the `id` (we'll call this `CUSTOMER_ID`).*

---

### 2️⃣ Add a Vehicle (Owner Only)
URL: `http://localhost:3000/vehicles/add`
Method: `POST`

**Body:**
*(Replace `OWNER_ID` with the actual ID you copied)*
```json
{
  "name": "Tesla Model S",
  "registration_number": "TESLA-001",
  "allowed_passengers": 4,
  "rate_per_km": 10,
  "owner_id": "PASTE_OWNER_ID_HERE"
}
```
*Hit Send. Copy the vehicle `id` from the response (`VEHICLE_ID`).*

---

### 3️⃣ Assign Driver to Vehicle
URL: `http://localhost:3000/vehicles/assign-driver/PASTE_VEHICLE_ID_HERE`
Method: `PATCH`

**Body:**
```json
{
  "driver_id": "PASTE_DRIVER_ID_HERE",
  "owner_id": "PASTE_OWNER_ID_HERE"
}
```

---

### 4️⃣ Create a Trip (Customer)
URL: `http://localhost:3000/trips/create`
Method: `POST`

**Body:**
```json
{
  "customer_id": "PASTE_CUSTOMER_ID_HERE",
  "vehicle_id": "PASTE_VEHICLE_ID_HERE",
  "start_date": "2024-02-01T10:00:00Z",
  "location": "New York to Boston",
  "distance_km": 300,
  "passengers": 2
}
```
*Hit Send. Copy the trip `id` (`TRIP_ID`).*

---

### 5️⃣ End the Trip
URL: `http://localhost:3000/trips/end/PASTE_TRIP_ID_HERE`
Method: `PATCH`

**Body:** (Empty) - Just hit Send.
*Response should show the `tripCost` (300 km * $10 = 3000).*

---

### 6️⃣ Check Analytics
URL: `http://localhost:3000/analytics`
Method: `GET`

*Hit Send. You should see counts for all the users, vehicles, and trips you created.*

---

## 🛑 Testing Errors (Optional)
Try these to see error handling in action:
1.  Try adding a vehicle more than 3 times in 1 minute (Rate Limiter will block you).
2.  Try creating a trip with a vehicle that is currently on a trip (Should say "Vehicle is not available").
3.  Try assigning a driver if you are not the owner (Should say 403 Forbidden).
