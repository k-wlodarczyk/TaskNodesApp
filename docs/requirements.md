# TaskNotes – Requirements

## 1. Overview

TaskNotes is a task manager organised as a tree of nodes (similar to OneNote).
Tasks live in nodes and are displayed as cards in the main window.

### Tech stack

| Area             | Technology                    |
| ---------------- | ----------------------------- |
| Frontend         | React (TypeScript)            |
| Styles           | CSS Modules                   |
| Backend          | Node.js (Express, TypeScript) |
| Database         | MongoDB v8                    |
| Automation tests | Playwright (TypeScript)       |

### Previsualization

![Previsualization](images/previsualization.png)

## 2. Domain rules

### 2.1 Nodes

- User organises work in a tree view with up to 3 levels of nesting.
- There are no level names – each node is just a node.
- Node's name must be unique among its siblings. Nodes which are not siblings can have the same name.

### 2.2 Tasks

#### General

- Each task belongs to exactly one node.
- User can add tasks in every node.
- When the user opens a higher node, the main window shows tasks from that node and all its descendant nodes.
- Creator is set automatically to the current user.

#### Title

- Title is required and unique within the node.
- Tasks from different nodes can have the same title.

#### Status

- Each task must have a status. If the user does not set it, the default is „To do”.
- Available statuses: To do, In progress, Done, Cancelled.

#### Deadline

- Deadline is optional.
- User picks a date of the deadline. The time is set to 23:59 by default (user's local time). User can change the time.
- User can create a new task with a deadline which has already passed.
- A task is overdue when its deadline has passed. Overdue tasks are highlighted on the task card.

#### Assignee

- Assignee is the creator by default.
- Assignee can be empty (displayed as „None”).
- Assignee has to have access to the task's node. _(MVP 2 – sharing)_
- If the assigned user loses access to the node, their tasks change assignee to „None”. _(MVP 2 – sharing)_

#### Deleting

- Each task can be deleted (hard delete only).
- Instead of a soft delete, the user should cancel the task.

#### Task card

- Each task card shows the path of node ancestors (e.g. clients → client1 → todos).
- If the task has a deadline, its date is visible on the task card.

### 2.3 Sharing

- Owner of a notebook can share the whole notebook or only selected sections. _(MVP 2)_

## 3. Roadmap

### MVP 1

| Area       | Scope                                                     | Status |
| ---------- | --------------------------------------------------------- | ------ |
| Nodes      | Creating new nodes, getting nodes list for the given user | DONE   |
| Nodes      | Changing node name                                        | DONE   |
| Nodes      | Reordering nodes (only within siblings)                   | DONE   |
| Tasks      | Creating new task                                         | DONE   |
| Tasks      | Getting tasks of a node (including all descendant nodes)  | DONE   |
| Nodes      | Deleting nodes (with all children and tasks)              |        |
| Users      | Sign up and login                                         |        |
| Frontend   | Connected to the API                                      |        |
| Deployment | App available online                                      |        |

### MVP 2

| Area   | Scope                             | Status |
| ------ | --------------------------------- | ------ |
| Nodes  | Moving nodes to different parents |        |
| Labels | Each task can have a label        |        |

### Ideas (MVP 3?)

- **Nodes** - Nodes can be protected with a password.
- **Notifications** - If a deadline expires, the app sends a notification via system notifications or email
