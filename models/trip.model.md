# Trip Model

**Table Name:** `trips`

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT uuid_generate_v4()` | Unique identifier for the trip. |
| `customer_id` | `UUID` | `REFERENCES users(id)`, `NOT NULL` | Customer who booked the trip. |
| `vehicle_id` | `UUID` | `REFERENCES vehicles(id)`, `NOT NULL` | Vehicle used for the trip. |
| `start_date` | `TIMESTAMPTZ` | `NOT NULL` | Start time of the trip. |
| `end_date` | `TIMESTAMPTZ` | `NULLABLE` | End time of the trip (set when completed). |
| `location` | `TEXT` | `NOT NULL` | Trip destination or route. |
| `distance_km` | `DECIMAL` | `NOT NULL` | Distance of the trip. |
| `passengers` | `INTEGER` | `NOT NULL` | Number of passengers. |
| `tripCost` | `DECIMAL` | `DEFAULT 0` | Calculated cost upon completion. |
| `isCompleted` | `BOOLEAN` | `DEFAULT FALSE` | Trip completion status. |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Timestamp of creation. |

## Relationships
- **Customer**: Many-to-One with `users` (via `customer_id`).
- **Vehicle**: Many-to-One with `vehicles` (via `vehicle_id`).
