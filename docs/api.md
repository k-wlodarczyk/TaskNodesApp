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

# Access

Data belongs to workspaces, not to users. A workspace owns a tree of nodes, and
each task belongs to a node (and to that node's workspace). A user can read and
change a workspace's nodes and tasks only as a member of that workspace.

| Case                                                 | Response |
| ---------------------------------------------------- | -------- |
| Not a member (or the workspace/node/task is missing) | 404      |
| A member without the required role                   | 403      |

`404` is used for other users' data on purpose, so a response never reveals
that a workspace, node or task exists. Roles: `owner` only for now.

# Requests

Request bodies are JSON, at most `100kb`. Id fields in the body (such as
`parentId`) must be strings or `null`; objects are rejected so query operators
cannot reach the database. Responses carry security headers (`helmet`) and no
`X-Powered-By`.

| Case                                        | Response |
| ------------------------------------------- | -------- |
| Malformed JSON body                         | 400      |
| Body larger than the limit                  | 413      |
| Too many requests from one client           | 429      |
| Id in the path is not a valid id            | 400      |

Rate limiting is per client IP (default 300 requests per 15 minutes) and can be
tuned or disabled with the `RATE_LIMIT_*` environment variables.

# Workspaces

## Workspaces – listing the user's workspaces

**Endpoint:** `GET /workspaces`

Returns the workspaces the current user is a member of, oldest first, with the
user's own `role` in each. The members list is not included.
`shortId` is a unique, permanent id for links in the frontend; API paths use `_id`.
A new user has no workspaces (`"workspaces": []`); none is created automatically.

### Example - success

```http
GET /workspaces
Authorization: Bearer <access_token>
```

Response `200`:

```json
{
  "status": "success",
  "data": {
    "workspaces": [
      {
        "_id": "6b0f1c2a8668d020ed807701",
        "shortId": "k3f9x2ab",
        "name": "Work",
        "role": "owner"
      },
      {
        "_id": "6b0f1c3b8668d020ed807702",
        "shortId": "p7m1q8zt",
        "name": "Home",
        "role": "owner"
      }
    ]
  }
}
```

## Workspaces – creating a workspace

**Endpoint:** `POST /workspaces`

### Fields

- **Name** – required, non-empty, max 100 characters, trimmed. Unique (case-sensitive)
  among the workspaces the current user owns; different users can use the same name.
- **shortId** – 8 characters (`a`–`z`, `0`–`9`), set by the server, never changes.
- The current user becomes the workspace's `owner`. Members are not accepted from the request.

### Errors

| Case                            | Response                |
| ------------------------------- | ----------------------- |
| Missing or invalid token        | 401                     |
| Missing, empty or non-text name | 400                     |
| Name longer than 100 characters | 400                     |
| User already owns one with it   | 409                     |
| Success                         | 201 + created workspace |

### Example - success

```http
POST /workspaces
Authorization: Bearer <access_token>
Content-Type: application/json

{ "name": "Work" }
```

Response `201`:

```json
{
  "status": "success",
  "data": {
    "workspace": {
      "_id": "6b0f1c2a8668d020ed807701",
      "shortId": "k3f9x2ab",
      "name": "Work",
      "role": "owner"
    }
  }
}
```

## Workspaces – renaming a workspace

**Endpoint:** `PATCH /workspaces/:id`

Only the workspace's `owner` can rename it.

### Errors

| Case                                     | Response                |
| ---------------------------------------- | ----------------------- |
| Missing or invalid token                 | 401                     |
| Missing, empty or non-text name          | 400                     |
| Name longer than 100 characters          | 400                     |
| Invalid workspace id format              | 400                     |
| Workspace not found or user not a member | 404                     |
| Member without the `owner` role          | 403                     |
| Name used by another workspace they own  | 409                     |
| Success                                  | 200 + renamed workspace |

# Nodes

Nodes form a tree inside a workspace, at most 3 levels deep
(depth `0`–`2`). Node names are unique among siblings in a workspace.

## Nodes – listing the nodes of a workspace

**Endpoint:** `GET /workspaces/:workspaceId/nodes`

Returns all nodes of the workspace as a flat list sorted by `depth`, then by
`order`. The client builds the tree from `parentId`.

Like workspaces, each node and task has a `shortId` (8 characters, `a`–`z`,
`0`–`9`, set by the server, never changes) used for links in the frontend;
API paths use `_id`.

### Example - success

```http
GET /workspaces/6b0f1c2a8668d020ed807701/nodes
Authorization: Bearer <access_token>
```

Response `200`:

```json
{
  "status": "success",
  "data": {
    "nodes": [
      {
        "_id": "6af98edd8668d020ed807716",
        "shortId": "n4d2w8qp",
        "name": "Project",
        "workspaceId": "6b0f1c2a8668d020ed807701",
        "parentId": null,
        "ancestors": [],
        "depth": 0,
        "order": 0,
        "createdAt": "2026-12-26T10:00:00.000Z",
        "updatedAt": "2026-12-26T10:00:00.000Z",
        "__v": 0
      }
    ]
  }
}
```

### Errors

| Case                                     | Response |
| ---------------------------------------- | -------- |
| Missing or invalid token                 | 401      |
| Invalid workspace id format              | 400      |
| Workspace not found or user not a member | 404      |

## Nodes – creating a node

**Endpoint:** `POST /workspaces/:workspaceId/nodes`

### Fields

- **Name** – required, non-empty, max 100 characters, trimmed, unique among siblings.
- **Parent** (`parentId`) – optional. Omitted or `null` = a root node.
  The parent must be in the same workspace and at most at depth `1`.
- **Workspace, ancestors, depth and order** – set by the server
  (the new node goes to the end of its siblings). Not accepted from the request.

### Errors

| Case                                         | Response           |
| -------------------------------------------- | ------------------ |
| Missing or invalid token                     | 401                |
| Missing or empty name                        | 400                |
| Name longer than 100 characters              | 400                |
| Parent already at the deepest level          | 400                |
| Invalid workspace or parent id format        | 400                |
| Workspace not found or user not a member     | 404                |
| Parent not found in this workspace           | 404                |
| A sibling with this name already exists      | 409                |
| Success                                      | 201 + created node |

## Nodes – renaming a node

**Endpoint:** `PATCH /nodes/:id`

Access is checked through the node's workspace.

### Errors

| Case                                                 | Response           |
| ---------------------------------------------------- | ------------------ |
| Missing or invalid token                             | 401                |
| Missing or empty name                                | 400                |
| Name longer than 100 characters                      | 400                |
| Invalid node id format                               | 400                |
| Node not found or user not a member of its workspace | 404                |
| A sibling with this name already exists              | 409                |
| Success                                              | 200 + renamed node |

## Nodes – reordering siblings

**Endpoint:** `PATCH /workspaces/:workspaceId/nodes/reorder`

### Fields

- **parentId** – optional, the parent whose children are reordered. Omitted or `null` = root nodes.
- **reorderedIds** – required, ids of **all** siblings in the new order, each exactly once.

### Errors

| Case                                               | Response                     |
| -------------------------------------------------- | ---------------------------- |
| Missing or invalid token                           | 401                          |
| `reorderedIds` is not an array of strings          | 400                          |
| Duplicate, unknown or missing sibling ids          | 400                          |
| Workspace not found or user not a member           | 404                          |
| Success                                            | 200 + siblings in new order  |

### Example - success

```http
PATCH /workspaces/6b0f1c2a8668d020ed807701/nodes/reorder
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "parentId": null,
  "reorderedIds": ["6af98edd8668d020ed807720", "6af98edd8668d020ed807716"]
}
```

# Tasks

## Tasks – creating new task

**Endpoint:** `POST /tasks`

### Fields

- **Title** – required, max 200 characters, unique within the node.
- **Description** – optional, max 5000 characters.
- **Node** – required. Each task belongs to exactly one node.
  The node must exist in a workspace the current user is a member of.
- **Workspace** (`workspaceId`) – set by the server from the node. Not accepted from the request.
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
| Node not found or user not a member     | 404                |
| Title already exists in this node       | 409                |
| Success                                 | 201 + created task |

## Tasks - Getting tasks of a node (including all descendant nodes)

**Endpoint:** `GET /tasks?nodeId=...`

### Query parameters

- **nodeId** - required. The node must exist in a workspace the current user is a member of.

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
| Node not found or user not a member     | 404      |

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
        "shortId": "t5k9r3xw",
        "title": "Buy milk",
        "description": "",
        "status": "to_do",
        "deadline": "2027-11-20T23:59:00.000Z",
        "createdBy": "11111111-1111-4111-8111-111111111111",
        "assigneeId": "11111111-1111-4111-8111-111111111111",
        "workspaceId": "6b0f1c2a8668d020ed807701",
        "nodeId": "6af98edd8668d020ed807716",
        "rootId": "6af98edd8668d020ed807716",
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
- **Node** – optional. Must be in the **same workspace** as the task
  (moving a task to another workspace is not allowed).
  The task is moved to the end of the new node's list.
- Any other field (`createdBy`, `workspaceId`, `order`, `assigneeId`, ...) is ignored.

### Errors

| Case                                           | Response           |
| ---------------------------------------------- | ------------------ |
| Missing or invalid token                       | 401                |
| No known fields in the body                    | 400                |
| Invalid type, empty title, status, deadline    | 400                |
| Invalid task or node id format                 | 400                |
| Task not found or user not a member            | 404                |
| Target node not found in the task's workspace  | 404                |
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
      "shortId": "t5k9r3xw",
      "title": "Buy milk",
      "description": "",
      "status": "in_progress",
      "deadline": null,
      "createdBy": "11111111-1111-4111-8111-111111111111",
      "assigneeId": "11111111-1111-4111-8111-111111111111",
      "workspaceId": "6b0f1c2a8668d020ed807701",
      "nodeId": "6af98edd8668d020ed807716",
      "rootId": "6af98edd8668d020ed807716",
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
| Task not found or user not a member     | 404      |
| Success                                 | 204      |

### Example - success

```http
DELETE /tasks/6af98f188668d020ed807717
Authorization: Bearer <access_token>
```

```http
HTTP/1.1 204 No Content
```

## Tasks – moving / reordering a task

**Endpoint:** `PATCH /tasks/reorder`

Moves one task to a new position in a board column, optionally changing its status
(dropping it into another column). `order` is a **fractional rank within `(rootId, status)`**
— one column of a whole node tree — so a task can be ranked anywhere in the column, even
above tasks that belong to other nodes of the same tree. The task is placed between the two
tasks it is dropped between (`prevId` above, `nextId` below).

### Fields

- **taskId** – required, the task being moved.
- **status** – required, the target column: one of `to_do`, `in_progress`, `done`, `cancelled`. Pass the task's current status to reorder within its column, or a different one to move it.
- **prevId** – optional, the task directly above the drop position, or `null` for the top.
- **nextId** – optional, the task directly below the drop position, or `null` for the bottom.

With neither neighbour given, the task is appended to the end of the target column.

### Errors

| Case                                                       | Response             |
| ---------------------------------------------------------- | -------------------- |
| Missing or invalid token                                   | 401                  |
| `taskId` missing or `status` invalid                       | 400                  |
| `prevId` / `nextId` not a string or `null`                 | 400                  |
| A given neighbour is not in the target column              | 400                  |
| Task not found or user not a member                        | 404                  |
| Success                                                    | 200 + the moved task |

### Example - success

```http
PATCH /tasks/reorder
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "taskId": "6af98f188668d020ed807717",
  "status": "to_do",
  "prevId": null,
  "nextId": "6af98f188668d020ed807719"
}
```
