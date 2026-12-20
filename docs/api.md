# Authentication

Every endpoint except `GET /health` requires a Supabase access token:

```http
Authorization: Bearer <access_token>
```

The token is verified with the Supabase project's public keys (JWKS), including
its issuer, audience (`authenticated`) and expiry. The user id is taken from the
token's `sub` claim.

| Case                                         | Response |
| -------------------------------------------- | -------- |
| Missing, malformed, expired or invalid token | 401      |

# Tasks

## Tasks – creating new task

**Endpoint:** `POST /tasks`

### Fields

- **Title** – required, max 200 characters, unique within the node.
- **Description** – optional, max 5000 characters.
- **Node** – required. Each task belongs to exactly one node.
  The node must exist and belong to the current user.
- **Status** – optional. If not provided, defaults to `to_do`.
  Available values (value => label):
  - `to_do` => To do
  - `in_progress` => In progress
  - `done` => Done
  - `cancelled` => Cancelled
- **Deadline** – optional. ISO 8601 date-time with timezone
  (e.g. `2026-11-20T22:59:00Z`), stored in UTC. `null` = no deadline.
- **Assignee** – optional. If not provided, defaults to the creator.
  Can be `null` (label „None”).
  MVP 1: only the creator or `null` (no sharing yet).
- **Created by** – set by the server to the current user. Not accepted from the request.
- **Order** – set by the server (last position in the node). Not accepted from the request.

### Errors

| Case                                    | Response           |
| --------------------------------------- | ------------------ |
| Missing or invalid token                | 401                |
| Missing or empty title                  | 400                |
| Title longer than 200 characters        | 400                |
| Invalid status                          | 400                |
| Invalid deadline                        | 400                |
| Assignee is another user                | 400                |
| Missing node id / invalid format        | 400                |
| Deadline without time or timezone       | 400                |
| Node not found or owned by another user | 404                |
| Title already exists in this node       | 409                |
| Success                                 | 201 + created task |

## Tasks - Getting tasks of a node (including all descendant nodes)

**Endpoint:** `GET /tasks?nodeId=...`

### Query parameters

- **nodeId** - required. The node must exist and belong to the current user.

### Response

`200`:

```json
{ "status": "success", "data": { "tasks": [ ... ] } }
```

Tasks are sorted by node, then by `order` within the node.
No tasks → `"tasks": []`.

### Errors

| Case                                    | Response |
| --------------------------------------- | -------- |
| Missing or invalid token                | 401      |
| Missing node id / invalid format        | 400      |
| Node not found or owned by another user | 404      |

### Example - success

Request:

```http
GET /tasks?nodeId=6af98edd8668d020ed807716
Authorization: Bearer <access_token>
```

Response `200`:

```json
{
  "status": "success",
  "data": {
    "tasks": [
      {
        "_id": "6af98f188668d020ed807717",
        "title": "Buy milk",
        "description": "",
        "status": "to_do",
        "deadline": "2027-11-20T23:59:00.000Z",
        "createdBy": "64b000000000000000000002",
        "assigneeId": "64b000000000000000000002",
        "nodeId": "6af98edd8668d020ed807716",
        "order": 0,
        "createdAt": "2026-11-15T10:53:12.706Z",
        "updatedAt": "2026-11-15T10:53:12.706Z",
        "__v": 0
      }
    ]
  }
}
```

### Example - error

Request:

```http
GET /tasks
Authorization: Bearer <access_token>
```

Response `400`:

```json
{
  "status": "fail",
  "message": "nodeId query parameter is required"
}
```

## Tasks – updating a task

**Endpoint:** `PATCH /tasks/:id`

Partial update: send only the fields that change. Omitted fields stay unchanged.
Sending the current values is allowed and returns the unchanged task.

### Fields

- **Title** – optional, non-empty, max 200 characters, unique within the node.
- **Description** – optional, max 5000 characters, can be empty.
- **Status** – optional, one of the task statuses.
- **Deadline** – optional. ISO 8601 date-time with timezone, or `null` to remove it.
- **Node** – optional. Must belong to the current user.
  The task is moved to the end of the new node's list.
- Any other field (`createdBy`, `order`, `assigneeId`, ...) is ignored.

### Errors

| Case                                           | Response           |
| ---------------------------------------------- | ------------------ |
| Missing or invalid token                       | 401                |
| No known fields in the body                    | 400                |
| Invalid type, empty title, status, deadline    | 400                |
| Invalid task or node id format                 | 400                |
| Task not found or owned by another user        | 404                |
| Target node not found or owned by another user | 404                |
| Title already exists in the target node        | 409                |
| Success                                        | 200 + updated task |

### Example - success

Request (change status and remove the deadline, title stays unchanged):

```http
PATCH /tasks/6af98f188668d020ed807717
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "status": "in_progress",
  "deadline": null
}
```

Response `200`:

```json
{
  "status": "success",
  "data": {
    "task": {
      "_id": "6af98f188668d020ed807717",
      "title": "Buy milk",
      "description": "",
      "status": "in_progress",
      "deadline": null,
      "createdBy": "64b000000000000000000002",
      "assigneeId": "64b000000000000000000002",
      "nodeId": "6af98edd8668d020ed807716",
      "order": 0,
      "createdAt": "2026-11-15T10:53:12.706Z",
      "updatedAt": "2026-12-04T22:43:57.274Z",
      "__v": 0
    }
  }
}
```

### Example - error

Request:

```http
PATCH /tasks/6af98f188668d020ed807717
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Pay bills"
}
```

Response `409` (another task in this node already has this title):

```json
{
  "status": "fail",
  "message": "Task: 'Pay bills' already exists in this node."
}
```

## Tasks – deleting a task

**Endpoint:** `DELETE /tasks/:id`

Permanently removes the task (hard delete). To keep the task but stop working on it,
set its status to `cancelled` instead.

### Errors

| Case                                    | Response |
| --------------------------------------- | -------- |
| Missing or invalid token                | 401      |
| Invalid task id format                  | 400      |
| Task not found or owned by another user | 404      |
| Success                                 | 204      |

### Example - success

```http
DELETE /tasks/6af98f188668d020ed807717
Authorization: Bearer <access_token>
```

```http
HTTP/1.1 204 No Content
```
