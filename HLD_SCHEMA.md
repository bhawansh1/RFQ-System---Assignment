# High-Level Design & Database Schema

This document provides the technical architecture and data structure for the British Auction RFQ system.

## 1. High-Level Design (HLD)

### System Architecture
The system follows a classic **Client-Server Architecture** with a persistent relational database.

```mermaid
graph TD
    User((User / Supplier))
    
    subgraph "Frontend (React)"
        UI[UI Components]
        State[State Management]
        API_Client[Axios Client]
    end
    
    subgraph "Backend (Node.js/Express)"
        Router[API Routes]
        Controller[Auction Logic Controller]
        Prisma[Prisma ORM]
    end
    
    subgraph "Database (PostgreSQL)"
        DB[(RFQ Database)]
    end
    
    User <--> UI
    UI <--> State
    State <--> API_Client
    API_Client <--> Router
    Router <--> Controller
    Controller <--> Prisma
    Prisma <--> DB
```

### Component Breakdown
1.  **Frontend (React):** Handles user interactions, form validations, and real-time polling to ensure the auction timer and rankings are always up to date.
2.  **Backend (Express):** Exposes RESTful endpoints. The core "Auction Engine" resides here, calculating whether a bid qualifies for a time extension based on the configurable business rules.
3.  **ORM (Prisma):** Acts as the bridge between the TypeScript code and the database, ensuring type safety and efficient querying.
4.  **Database (PostgreSQL):** Stores relational data for RFQs, Bids, and Activity Logs.

---

## 2. Database Schema Design

The schema is designed to support 1-to-Many relationships between an RFQ and its bids/logs.

### RFQ Table
Stores the auction configuration and status.

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID (PK) | Unique identifier for the RFQ. |
| `name` | String | Reference ID or Name of the RFQ. |
| `startDate` | DateTime | When bidding can begin. |
| `initialCloseDate` | DateTime | The original intended close time. |
| `currentCloseDate` | DateTime | The dynamically updated close time (due to extensions). |
| `forcedCloseDate` | DateTime | The absolute hard deadline. |
| `status` | String | Enum: `ACTIVE`, `CLOSED`, `FORCE_CLOSED`. |
| `triggerWindow` | Integer | X minutes before end to monitor activity. |
| `extensionDuration` | Integer | Y minutes to add per extension. |
| `extensionTrigger` | String | Rule: `BID_RECEIVED`, `RANK_CHANGE`, or `L1_RANK_CHANGE`. |

### Bid Table
Stores every quote submitted by suppliers.

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID (PK) | Unique identifier for the bid. |
| `rfqId` | UUID (FK) | Relation to the RFQ table. |
| `carrierName` | String | Name of the supplier/carrier. |
| `freightCharges` | Float | Core transportation cost. |
| `originCharges` | Float | Pickup-side costs. |
| `destinationCharges`| Float | Delivery-side costs. |
| `totalAmount` | Float | Calculated sum of all charges (used for ranking). |
| `transitTime` | String | Supplier's delivery commitment. |
| `createdAt` | DateTime | Timestamp used to verify the "Trigger Window" rule. |

### ActivityLog Table
Audit trail for transparency.

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID (PK) | Unique identifier. |
| `rfqId` | UUID (FK) | Relation to the RFQ table. |
| `action` | String | e.g., `BID_RECEIVED`, `AUCTION_EXTENDED`. |
| `details` | Text | Description (e.g., "Time extended by 5 mins"). |
| `createdAt` | DateTime | Timestamp of the event. |
