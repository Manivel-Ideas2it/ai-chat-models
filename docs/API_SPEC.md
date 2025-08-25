# API Specification

This document defines the REST API for the open-source LLM comparison platform. All endpoints return JSON. Authentication is via JWT in the Authorization header unless otherwise noted.

---

## Users & Authentication

### Register
- **Module/Resource:** Users
- **Endpoint:** `POST /api/auth/register`
- **Description:** Create a new user account.
- **Authentication:** None
- **Request Headers:**
  - `Content-Type: application/json`
- **Request Body:**
  - `email` (string, required): User email
  - `password` (string, required): User password
- **Success Response:**
  - **Status:** 201 Created
  - **Body:**
    ```json
    { "message": "Registration successful" }
    ```
- **Error Responses:**
  - **400 Bad Request:**
    ```json
    { "error": "ValidationError", "message": "Invalid email format" }
    ```
  - **409 Conflict:**
    ```json
    { "error": "Conflict", "message": "Email already exists" }
    ```
- **Security Notes:**
  - Input validation on email and password strength.
  - Rate limit registration attempts per IP.

---

### Login
- **Module/Resource:** Users
- **Endpoint:** `POST /api/auth/login`
- **Description:** Authenticate user and return JWT.
- **Authentication:** None
- **Request Headers:**
  - `Content-Type: application/json`
- **Request Body:**
  - `email` (string, required): User email
  - `password` (string, required): User password
- **Success Response:**
  - **Status:** 200 OK
  - **Body:**
    ```json
    { "token": "jwt-token" }
    ```
- **Error Responses:**
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid credentials" }
    ```
- **Security Notes:**
  - Input validation on email and password.
  - Rate limit login attempts per IP.

---

### Get Current User
- **Module/Resource:** Users
- **Endpoint:** `GET /api/users/me`
- **Description:** Get current authenticated user's profile.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Success Response:**
  - **Status:** 200 OK
  - **Body:**
    ```json
    {
      "id": "uuid",
      "email": "user@example.com",
      "settings": { }
    }
    ```
- **Error Responses:**
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
- **Security Notes:**
  - JWT must be valid and not expired.

---

### Update User Settings
- **Module/Resource:** Users
- **Endpoint:** `PATCH /api/users/me/settings`
- **Description:** Update user settings/preferences.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **Request Body:**
  - `settings` (object, required): User settings/preferences
- **Success Response:**
  - **Status:** 200 OK
- **Error Responses:**
  - **400 Bad Request:**
    ```json
    { "error": "ValidationError", "message": "Invalid settings format" }
    ```
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
- **Security Notes:**
  - Validate settings object structure.

---

## Projects

### List Projects
- **Module/Resource:** Projects
- **Endpoint:** `GET /api/projects`
- **Description:** List all projects for the authenticated user.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Query Parameters:**
  - `limit` (integer, optional): Max results to return
  - `offset` (integer, optional): Results to skip
- **Success Response:**
  - **Status:** 200 OK
  - **Body:** Array of project objects
- **Error Responses:**
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
- **Security Notes:**
  - Only return projects owned by the authenticated user.

---

### Create Project
- **Module/Resource:** Projects
- **Endpoint:** `POST /api/projects`
- **Description:** Create a new project.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **Request Body:**
  - `name` (string, required): Project name
  - `system_instructions` (string, optional): System prompt/instructions
- **Success Response:**
  - **Status:** 201 Created
  - **Body:** Project object
- **Error Responses:**
  - **400 Bad Request:**
    ```json
    { "error": "ValidationError", "message": "Project name required" }
    ```
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
- **Security Notes:**
  - Validate project name length and uniqueness per user.

---

### Update Project
- **Module/Resource:** Projects
- **Endpoint:** `PATCH /api/projects/{project_id}`
- **Description:** Update a project’s name or system instructions.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **Path Parameters:**
  - `project_id` (UUID, required): Project identifier
- **Request Body:**
  - `name` (string, optional): New project name
  - `system_instructions` (string, optional): New system instructions
- **Success Response:**
  - **Status:** 200 OK
  - **Body:** Updated project object
- **Error Responses:**
  - **400 Bad Request:**
    ```json
    { "error": "ValidationError", "message": "Invalid project data" }
    ```
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
  - **404 Not Found:**
    ```json
    { "error": "NotFound", "message": "Project not found" }
    ```
- **Security Notes:**
  - Only allow updates to projects owned by the user.

---

### Delete Project
- **Module/Resource:** Projects
- **Endpoint:** `DELETE /api/projects/{project_id}`
- **Description:** Delete a project.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Path Parameters:**
  - `project_id` (UUID, required): Project identifier
- **Success Response:**
  - **Status:** 204 No Content
- **Error Responses:**
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
  - **404 Not Found:**
    ```json
    { "error": "NotFound", "message": "Project not found" }
    ```
- **Security Notes:**
  - Only allow deletion of projects owned by the user.

---

## Chat Sessions & Messages

### List Chat Sessions
- **Module/Resource:** ChatSessions
- **Endpoint:** `GET /api/chatsessions`
- **Description:** List all chat sessions for the authenticated user.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Query Parameters:**
  - `limit` (integer, optional): Max results to return
  - `offset` (integer, optional): Results to skip
- **Success Response:**
  - **Status:** 200 OK
  - **Body:** Array of chat session objects
- **Error Responses:**
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
- **Security Notes:**
  - Only return chat sessions owned by the authenticated user.

---

### Create Chat Session
- **Module/Resource:** ChatSessions
- **Endpoint:** `POST /api/chatsessions`
- **Description:** Create a new chat session.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **Request Body:**
  - `project_id` (UUID, required): Associated project
- **Success Response:**
  - **Status:** 201 Created
  - **Body:** Chat session object
- **Error Responses:**
  - **400 Bad Request:**
    ```json
    { "error": "ValidationError", "message": "Project ID required" }
    ```
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
- **Security Notes:**
  - Only allow creation for projects owned by the user.

---

### List Messages in Session
- **Module/Resource:** Messages
- **Endpoint:** `GET /api/chatsessions/{session_id}/messages`
- **Description:** List all messages in a chat session.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Path Parameters:**
  - `session_id` (UUID, required): Chat session identifier
- **Query Parameters:**
  - `limit` (integer, optional): Max results to return
  - `offset` (integer, optional): Results to skip
- **Success Response:**
  - **Status:** 200 OK
  - **Body:** Array of message objects
- **Error Responses:**
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
  - **404 Not Found:**
    ```json
    { "error": "NotFound", "message": "Chat session not found" }
    ```
- **Security Notes:**
  - Only allow access to sessions owned by the user.

---

### Send Message (Prompt)
- **Module/Resource:** Messages
- **Endpoint:** `POST /api/chatsessions/{session_id}/messages`
- **Description:** Send a prompt to one or more models in a chat session.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **Path Parameters:**
  - `session_id` (UUID, required): Chat session identifier
- **Request Body:**
  - `content` (string, required): User prompt
  - `model_ids` (array of UUID, required): List of model IDs to query
  - `enhance_prompt` (boolean, optional): Whether to enhance the prompt
- **Success Response:**
  - **Status:** 200 OK
  - **Body:** Array of model responses (one per model)
- **Error Responses:**
  - **400 Bad Request:**
    ```json
    { "error": "ValidationError", "message": "Invalid input" }
    ```
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
  - **404 Not Found:**
    ```json
    { "error": "NotFound", "message": "Chat session not found" }
    ```
- **Security Notes:**
  - Validate model IDs and session ownership.
  - Rate limit prompt submissions per user.

---

## Prompts (Community Promptbook)

### List Public Prompts
- **Module/Resource:** Prompts
- **Endpoint:** `GET /api/prompts/public`
- **Description:** List all public prompts.
- **Authentication:** Optional
- **Request Headers:**
  - `Authorization: Bearer <token>` (optional)
- **Query Parameters:**
  - `limit` (integer, optional): Max results to return
  - `offset` (integer, optional): Results to skip
- **Success Response:**
  - **Status:** 200 OK
  - **Body:** Array of public prompt objects
- **Error Responses:**
  - **500 Internal Server Error:**
    ```json
    { "error": "ServerError", "message": "Unexpected error" }
    ```
- **Security Notes:**
  - Only return prompts marked as public.

---

### List My Prompts
- **Module/Resource:** Prompts
- **Endpoint:** `GET /api/prompts/mine`
- **Description:** List all prompts created by the authenticated user.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Query Parameters:**
  - `limit` (integer, optional): Max results to return
  - `offset` (integer, optional): Results to skip
- **Success Response:**
  - **Status:** 200 OK
  - **Body:** Array of prompt objects
- **Error Responses:**
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
- **Security Notes:**
  - Only return prompts owned by the user.

---

### Create Prompt
- **Module/Resource:** Prompts
- **Endpoint:** `POST /api/prompts`
- **Description:** Create a new prompt.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **Request Body:**
  - `content` (string, required): Prompt text
  - `is_public` (boolean, optional): Whether to share with community
- **Success Response:**
  - **Status:** 201 Created
  - **Body:** Prompt object
- **Error Responses:**
  - **400 Bad Request:**
    ```json
    { "error": "ValidationError", "message": "Prompt content required" }
    ```
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
- **Security Notes:**
  - Validate prompt content length.
  - Moderate public prompts for inappropriate content.

---

### Update Prompt
- **Module/Resource:** Prompts
- **Endpoint:** `PATCH /api/prompts/{prompt_id}`
- **Description:** Update a prompt’s content or visibility.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **Path Parameters:**
  - `prompt_id` (UUID, required): Prompt identifier
- **Request Body:**
  - `content` (string, optional): New prompt text
  - `is_public` (boolean, optional): Update visibility
- **Success Response:**
  - **Status:** 200 OK
  - **Body:** Updated prompt object
- **Error Responses:**
  - **400 Bad Request:**
    ```json
    { "error": "ValidationError", "message": "Invalid prompt data" }
    ```
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
  - **404 Not Found:**
    ```json
    { "error": "NotFound", "message": "Prompt not found" }
    ```
- **Security Notes:**
  - Only allow updates to prompts owned by the user.

---

### Delete Prompt
- **Module/Resource:** Prompts
- **Endpoint:** `DELETE /api/prompts/{prompt_id}`
- **Description:** Delete a prompt.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Path Parameters:**
  - `prompt_id` (UUID, required): Prompt identifier
- **Success Response:**
  - **Status:** 204 No Content
- **Error Responses:**
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
  - **404 Not Found:**
    ```json
    { "error": "NotFound", "message": "Prompt not found" }
    ```
- **Security Notes:**
  - Only allow deletion of prompts owned by the user.

---

## Models

### List Available Models
- **Module/Resource:** Models
- **Endpoint:** `GET /api/models`
- **Description:** List all available LLM models.
- **Authentication:** Optional
- **Request Headers:**
  - `Authorization: Bearer <token>` (optional)
- **Success Response:**
  - **Status:** 200 OK
  - **Body:** Array of model objects
- **Error Responses:**
  - **500 Internal Server Error:**
    ```json
    { "error": "ServerError", "message": "Unexpected error" }
    ```
- **Security Notes:**
  - Only return models marked as enabled.

---

## Usage Tracking

### Get Usage
- **Module/Resource:** Usage
- **Endpoint:** `GET /api/usage/me`
- **Description:** Get current user's token usage for the current period.
- **Authentication:** JWT Required
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Success Response:**
  - **Status:** 200 OK
  - **Body:**
    ```json
    {
      "tokens_used": 12345,
      "period_start": "2024-06-01",
      "period_end": "2024-06-30"
    }
    ```
- **Error Responses:**
  - **401 Unauthorized:**
    ```json
    { "error": "Unauthorized", "message": "Invalid or missing token" }
    ```
- **Security Notes:**
  - Only allow access to the authenticated user's usage data.

---

## Error Handling
- All errors return JSON with `error` and `message` fields.
- Example:
  ```json
  { "error": "ValidationError", "message": "Email already exists" }
  ```

---

## Security & Rate Limiting
- All sensitive endpoints require JWT authentication.
- Passwords must be hashed using a strong algorithm.
- Rate limiting is enforced per user (and optionally per IP) to prevent abuse.
- All data in transit must use HTTPS.
- Input validation and output encoding must be enforced throughout.

---

## Extensibility Notes
- API is versioned under `/api/` for future compatibility.
- New endpoints can be added for analytics, audit logs, or additional features as needed.