# Database Schema

This document outlines the core data models and relationships for the open-source LLM comparison platform.

---

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o{ ChatSession : has
    User ||--o{ Project : owns
    User ||--o{ Prompt : creates
    User ||--o{ Usage : tracks
    ChatSession ||--o{ Message : contains
    ChatSession }o--|| Project : "belongs to"
    Message }o--|| Model : "from/to"
    Project ||--o{ ChatSession : groups
    Model ||--o{ Message : generates
```

---

## Table Definitions

### 1. User
| Field         | Type         | Constraints           | Description                       |
|-------------- |------------- |----------------------|-----------------------------------|
| id            | UUID         | PK, unique, not null | User identifier                   |
| email         | VARCHAR(255) | unique, not null     | User email                        |
| password_hash | VARCHAR(255) | not null             | Hashed password                   |
| settings      | JSONB        |                      | User preferences/settings         |
| created_at    | TIMESTAMP    | not null             | Account creation time             |

### 2. Project
| Field            | Type         | Constraints           | Description                       |
|----------------- |------------- |----------------------|-----------------------------------|
| id               | UUID         | PK, unique, not null | Project identifier                |
| user_id          | UUID         | FK -> User.id        | Owner                             |
| name             | VARCHAR(100) | not null             | Project name                      |
| system_instructions | TEXT      |                      | Project/system prompt             |
| created_at       | TIMESTAMP    | not null             | Creation time                     |
| updated_at       | TIMESTAMP    |                      | Last update time                  |

### 3. ChatSession
| Field         | Type      | Constraints           | Description                       |
|-------------- |---------- |----------------------|-----------------------------------|
| id            | UUID      | PK, unique, not null | Chat session identifier           |
| user_id       | UUID      | FK -> User.id        | Session owner                     |
| project_id    | UUID      | FK -> Project.id     | Associated project                |
| created_at    | TIMESTAMP | not null             | Session start time                |
| updated_at    | TIMESTAMP |                      | Last activity time                |

### 4. Message
| Field           | Type      | Constraints           | Description                       |
|---------------- |---------- |----------------------|-----------------------------------|
| id              | UUID      | PK, unique, not null | Message identifier                |
| chat_session_id | UUID      | FK -> ChatSession.id | Parent chat session               |
| sender          | VARCHAR(20)| not null            | 'user' or 'model'                 |
| model_id        | UUID      | FK -> Model.id       | Model that generated the message   |
| content         | TEXT      | not null             | Message content                   |
| timestamp       | TIMESTAMP | not null             | Message time                      |

### 5. Prompt
| Field         | Type         | Constraints           | Description                       |
|-------------- |------------- |----------------------|-----------------------------------|
| id            | UUID         | PK, unique, not null | Prompt identifier                 |
| user_id       | UUID         | FK -> User.id        | Creator                           |
| content       | TEXT         | not null             | Prompt text                       |
| is_public     | BOOLEAN      | default false        | Shared with community?            |
| created_at    | TIMESTAMP    | not null             | Creation time                     |
| updated_at    | TIMESTAMP    |                      | Last update time                  |

### 6. Model
| Field         | Type         | Constraints           | Description                       |
|-------------- |------------- |----------------------|-----------------------------------|
| id            | UUID         | PK, unique, not null | Model identifier                  |
| name          | VARCHAR(100) | unique, not null     | Model name (e.g., Llama 2)        |
| description   | TEXT         |                      | Model description                 |
| is_enabled    | BOOLEAN      | default true         | Available for use?                |

### 7. Usage
| Field         | Type      | Constraints           | Description                       |
|-------------- |---------- |----------------------|-----------------------------------|
| id            | UUID      | PK, unique, not null | Usage record identifier           |
| user_id       | UUID      | FK -> User.id        | User                              |
| tokens_used   | INTEGER   | not null             | Tokens used in period             |
| period_start  | DATE      | not null             | Usage period start                |
| period_end    | DATE      | not null             | Usage period end                  |

---

## Rationale
- **User:** Core entity for authentication and personalization.
- **Project:** Organizes chats and system instructions for context consistency.
- **ChatSession:** Represents a single conversation, linked to a project.
- **Message:** Stores all user and model messages, with model attribution.
- **Prompt:** Allows users to save and share effective prompts.
- **Model:** Catalog of available LLMs for chat and comparison.
- **Usage:** Tracks token usage for fair, free access and abuse prevention.

---

## Notes
- All UUIDs can be generated by the backend or database.
- Timestamps use UTC.
- JSONB fields (e.g., settings) allow flexible user preferences.
- This schema is suitable for PostgreSQL but can be adapted for other SQL databases.

---

## Best Practices & Recommendations

### Security
- Always store passwords as strong hashes (e.g., bcrypt, argon2); never store plain text passwords.
- Use HTTPS for all data in transit.
- Enforce unique constraints on emails and model names.
- Use parameterized queries or ORM to prevent SQL injection.
- Consider adding fields for account status (active, suspended) and last login for security monitoring.

### Optimization
- Add indexes on:
  - `user_id` in ChatSession, Project, Prompt, Usage
  - `chat_session_id` in Message
  - `model_id` in Message
  - `is_public` in Prompt (for community prompt queries)
- Consider partitioning or archiving old chat/message data for very large-scale usage.
- Use connection pooling and query optimization in the backend.

### Performance
- Paginate large result sets (chat history, community prompts).
- Cache frequently accessed data (e.g., model list, public prompts) as needed.
- Use asynchronous processing for heavy tasks (e.g., LLM inference, prompt enhancement).
- Monitor query performance and optimize with EXPLAIN plans as needed.

### Other Best Practices
- Consider a separate audit log table for sensitive actions (login, prompt sharing, etc.).
- If you want to allow recovery, add `deleted_at` fields for soft deletes.
- Define data retention policies for old data (especially messages and usage records).

---

## Suitability Assessment

This schema is well-aligned with the requirements of the open-source LLM comparison platform:
- **Security:** Provides a solid foundation for secure user authentication and data management when implemented with best practices.
- **Optimization:** Normalized structure and recommended indexes support efficient queries and scalability.
- **Performance:** Designed for fast access to user, chat, and prompt data, and can be scaled for high-traffic scenarios with minor adjustments.
- **Extensibility:** Flexible enough to add new features (e.g., audit logs, soft deletes, analytics) as the platform grows.
