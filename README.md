# VoltGrid - Distributed EV Charging Station & Grid Load Balancing Platform (PS048)

VoltGrid is an enterprise microservices platform engineered to manage nationwide electric vehicle charging infrastructure, high-concurrency charging sessions, real-time grid load stability, and dynamic session billing.

---

## 🏛️ Microservices Architecture

```mermaid
graph TD
    Client[EV Driver / Admin Client] -->|Port 8080| Gateway[API Gateway :8080<br>Spring Cloud Gateway + Routing + CORS]
    
    Gateway -->|/api/users/**| US[User Service :8081<br>JWT Stateless Auth & User Roles]
    Gateway -->|/api/stations/**| SS[Station Service :8082<br>Station CRUD & Grid Telemetry]
    Gateway -->|/api/bookings/**| CS[Booking/Session Service :8083<br>Plug-in, Telemetry & Lifecycle]
    Gateway -->|/api/billing/**| BS[Billing Service :8084<br>Dynamic Tariffs & Invoicing]
    
    CS -->|Feign: Validate User| US
    CS -->|Feign: Atomic Power/Slot Allocation| SS
    CS -->|Feign: Generate Session Bill| BS
    
    Eureka[Eureka Server :8761<br>Netflix Eureka Discovery] -.-> Gateway
    Eureka -.-> US
    Eureka -.-> SS
    Eureka -.-> CS
    Eureka -.-> BS
```

---

## 🚀 Service Ports & Responsibilities

| Service | Port | Description |
| :--- | :--- | :--- |
| **Eureka Server** | `8761` | Dynamic Service Discovery & Registry |
| **API Gateway** | `8080` | Single entry point, load balancing (`lb://`), global CORS, request routing |
| **User Service** | `8081` | JWT authentication, user registration, driver/admin roles |
| **Station Service** | `8082` | Charging station CRUD, max power capacity (kW), live grid load, atomic slot & power allocation |
| **Booking / Session Service** | `8083` | Reservation, plug-in event, real-time energy telemetry (`kWh`, `kW`, `% SoC`), session stop |
| **Billing Service** | `8084` | Dynamic session billing, peak grid demand surcharge calculation, payments |

---

## 📁 Project Structure

```
SDP PROJECT EV/
├── backend/
│   ├── eureka-server/       (Port: 8761 - Service Registry)
│   ├── api-gateway/         (Port: 8080 - Routing & Gateway)
│   ├── user-service/        (Port: 8081 - JWT Auth & Users)
│   ├── station-service/     (Port: 8082 - Charging Station CRUD & Grid Power)
│   ├── booking-service/     (Port: 8083 - Sessions, Telemetry & Booking)
│   └── billing-service/     (Port: 8084 - Invoicing & Dynamic Tariffs)
├── frontend/
│   ├── src/                 (React 18 + Vite + Tailwind/Modern UI)
│   ├── package.json
│   └── ...
├── voltgrid-api-tests.http
└── README.md
```

---

## 🛠️ How to Run

### Backend (Spring Tools Suite / STS / Eclipse):
1. Open Eclipse / STS.
2. Import the microservices from the `backend/` directory:
   - `backend/eureka-server`
   - `backend/user-service`
   - `backend/station-service`
   - `backend/billing-service`
   - `backend/booking-service`
   - `backend/api-gateway`
3. In the **Boot Dashboard**, start the services in this order:
   1. `eureka-server` (wait 5 seconds for registry to initialize)
   2. `user-service`
   3. `station-service`
   4. `billing-service`
   5. `booking-service`
   6. `api-gateway`

### Frontend (React + Vite):
1. Open terminal:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
2. Open **http://localhost:5173** in your browser.

---

## 🧪 End-to-End API Workflow (Via API Gateway `http://localhost:8080`)

### 1. User Registration & Login (JWT)
**Register Driver:**
```http
POST http://localhost:8080/api/users/register
Content-Type: application/json

{
  "name": "Alex Driver",
  "email": "alex@voltgrid.com",
  "password": "password123",
  "phone": "+1234567890",
  "role": "ROLE_CUSTOMER"
}
```

**Login:**
```http
POST http://localhost:8080/api/users/login
Content-Type: application/json

{
  "email": "alex@voltgrid.com",
  "password": "password123"
}
```

---

### 2. Create Charging Station with Grid Capacity (Admin)
```http
POST http://localhost:8080/api/stations
Content-Type: application/json

{
  "stationName": "VoltGrid Metro Hub #1",
  "location": "Downtown Central, Bay Area",
  "totalChargers": 4,
  "availableChargers": 4,
  "status": "ACTIVE",
  "maxPowerCapacityKw": 150.0,
  "currentLoadKw": 0.0,
  "pricePerKwh": 0.28,
  "chargerType": "DC_FAST"
}
```

---

### 3. Reserve a Charging Slot (With Grid Load Check)
```http
POST http://localhost:8080/api/bookings/reserve
Content-Type: application/json

{
  "userId": 1,
  "stationId": 1,
  "requestedPowerKw": 50.0
}
```
*Note: This automatically verifies user existence and atomically decrements station available chargers and reserves 50 kW on the grid.*

---

### 4. Vehicle Plug-In Event (Start Active Charging)
```http
POST http://localhost:8080/api/bookings/1/plug-in
```
*Session transitions from `RESERVED` to `CHARGING`.*

---

### 5. Stream Real-Time Energy Telemetry
```http
PUT http://localhost:8080/api/bookings/1/telemetry
Content-Type: application/json

{
  "energyConsumedKwh": 35.5,
  "currentChargingRateKw": 48.2,
  "batterySoCPercentage": 85.0
}
```

---

### 6. Unplug / Stop Charging Session
```http
POST http://localhost:8080/api/bookings/1/stop
```
*Stops session, calculates duration, atomically releases grid power and charger slot at the station, and automatically triggers the Billing Service.*

---

### 7. View Generated Dynamic Bill & Pay
**Get Bill for Session:**
```http
GET http://localhost:8080/api/billing/session/1
```

**Pay Bill:**
```http
POST http://localhost:8080/api/billing/1/pay
Content-Type: application/json

{
  "paymentMethod": "CREDIT_CARD",
  "amount": 9.94
}
```
