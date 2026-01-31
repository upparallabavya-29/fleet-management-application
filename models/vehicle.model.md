# Vehicle Model

**Table Name:** `vehicles`

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT uuid_generate_v4()` | Unique identifier for the vehicle. |
| `name` | `TEXT` | `NOT NULL` | Name/Model of the vehicle. |
| `registration_number` | `TEXT` | `UNIQUE`, `NOT NULL` | Vehicle registration plate number. |
| `allowed_passengers` | `INTEGER` | `NOT NULL`, `CHECK (allowed_passengers > 0)` | Maximum capacity. |
| `isAvailable` | `BOOLEAN` | `DEFAULT TRUE` | Availability status. |
| `driver_id` | `UUID` | `REFERENCES users(id)`, `NULLABLE` | Assigned driver ID. |
| `rate_per_km` | `DECIMAL` | `NOT NULL` | Cost per kilometer. |
| `owner_id` | `UUID` | `REFERENCES users(id)`, `NOT NULL` | Owner ID. |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Timestamp of creation. |

## Relationships
- **Owner**: Many-to-One with `users` (via `owner_id`).
- **Driver**: One-to-One (or Many-to-One logic depending on assignment) with `users` (via `driver_id`).
