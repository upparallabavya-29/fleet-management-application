# User Model

**Table Name:** `users`

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT uuid_generate_v4()` | Unique identifier for the user. |
| `name` | `TEXT` | `NOT NULL` | Full name of the user. |
| `email` | `TEXT` | `UNIQUE`, `NOT NULL` | Email address, used for login. |
| `password` | `TEXT` | `NOT NULL` | Raw password (as per requirement). |
| `role` | `TEXT` | `NOT NULL`, `CHECK (role IN ('customer', 'owner', 'driver'))` | User role. |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Timestamp of creation. |

## Relationships
- None explicitly defined in requirements, but referenced by other tables.
