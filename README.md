# British Auction RFQ System

A specialized Request for Quotation (RFQ) platform featuring a **British Auction** bidding engine. This system prevents last-minute bidding manipulation and encourages fair supplier competition through automated time extensions and real-time rankings.

## 🚀 Key Features

- **Automated Extensions:** The auction timer automatically extends if bidding activity occurs within the trigger window.
- **Configurable Triggers:** Supports three extension rules:
  - Any bid received.
  - Any change in supplier rankings.
  - Change in the Lowest Bidder (L1) only.
- **Forced Close Rule:** A hard "Forced Close Time" ensures the auction eventually ends, preventing infinite extensions.
- **Real-time Ranking:** Suppliers are automatically ranked (L1, L2, L3...) based on their total quote amount.
- **Activity Audit Log:** Transparent tracking of every bid submission and time extension with the associated reason.

## 🛠️ Tech Stack

- **Frontend:** React, Vite, TypeScript, Vanilla CSS (Enterprise SaaS Theme).
- **Backend:** Node.js, Express, TypeScript, Prisma ORM.
- **Database:** PostgreSQL (via Docker).

---

## 🏃‍♂️ How to Run Locally

### 1. Prerequisites
- Node.js installed.
- Docker & Docker Compose installed.

### 2. Setup Database
Start the PostgreSQL container:
```bash
docker-compose up -d
```

### 3. Setup Backend
```bash
cd server
npm install
npm run prisma:migrate
npm run dev
```
The server will run on `http://localhost:5000`.

### 4. Setup Frontend
```bash
cd client
npm install
npm run dev
```
The application will be available at `http://localhost:3000`.

---

## 📖 Application Flow (How to Use)

### 1. Initialize an Auction
- Navigate to **"Create RFQ"**.
- Set your **Initial Bid Close Time** (e.g., 5 mins from now) and a **Forced Bid Close Time** (e.g., 15 mins from now).
- Define your **Trigger Window (X)** and **Extension Duration (Y)**.

### 2. Submit Quotes
- From the **Live Auctions** list, select your RFQ.
- Use the **Submit Bid** form to enter charges (Freight, Origin, Destination).
- The system automatically calculates the total and assigns a rank (L1 is the most competitive).

### 3. Observe the British Auction Logic
- When a bid is submitted within the **Trigger Window**, notice the **Current Close Time** in the sidebar automatically increase by the **Extension Duration**.
- Check the **Activity Log** at the bottom of the page to see the audit trail of extensions.

### 4. Forced Completion
- Once the time hits the **Forced Bid Close Time**, the auction will status will change to `FORCE_CLOSED`, and no further bids will be accepted, regardless of activity.

---

## 🧪 Testing Scenarios
1. **Rank Competition:** Submit a bid lower than the current L1 to see rankings shift instantly.
2. **Time Manipulation:** Submit a bid just before the auction closes to verify the timer extension.
3. **Boundary Test:** Verify that the "Forced Close" time is respected as the absolute deadline.
