# Frontend Architecture Specification

## 1. Overall Purpose and Proposed Tech Stack

The frontend will provide a modern, responsive, and accessible user interface for the open-source LLM comparison platform, enabling users to interact with multiple LLMs, manage projects, share prompts, and view chat histories.

**Proposed Tech Stack:**
- **Frontend Framework:** React (with Vite or Create React App)
- **State Manager:** Zustand (for global state)
- **Styling Library:** styled-components (CSS-in-JS)
- **Data Fetching Library:** React Query (for API calls, caching, and async state)
- **Routing:** React Router
- **Form Handling:** React Hook Form
- **Accessibility:** WCAG 2.1 AA baseline, semantic HTML, ARIA attributes

---

## 2. UI/UX Enhancement List

To achieve a pixel-perfect, highly polished chat interface similar to leading AI comparison platforms, the following enhancements will be included:

1. **Grid-Based Chat Layout:**
   - Use a grid or flexbox layout to display each model’s response in a separate, equally sized column.
   - Columns are responsive and scrollable if there are many models.
2. **Model Branding & Icons:**
   - Display each model’s name and icon/logo at the top of its column.
   - Use color or style cues to differentiate models visually.
3. **Action Buttons for Each Response:**
   - Add “Share” and “Feedback” buttons below each model’s response.
   - Tooltips or modals for feedback submission.
4. **Consistent Card Styling:**
   - Use a Card component for each model’s response, with uniform padding, border, and shadow.
   - Ensure cards are visually separated but aligned.
5. **Persistent Prompt Input Bar:**
   - Keep the prompt input bar fixed at the bottom of the chat area, always visible.
   - Keyboard shortcuts for sending prompts (e.g., Ctrl+Enter).
6. **Dark Theme & Theming Support:**
   - Fine-tune the dark color palette for contrast and readability.
   - Support light/dark mode toggle.
7. **Minimal Top Navigation:**
   - Clean top bar, showing only model names/icons and essential actions.
   - Optional settings or profile dropdown.
8. **Responsive Design:**
   - Layout adapts gracefully to mobile and tablet screens.
   - Collapse columns or use horizontal scrolling on smaller devices.
9. **Loading & Error States:**
   - Skeleton loaders or spinners while waiting for model responses.
   - Inline error messages for failed requests.
10. **Accessibility Enhancements:**
    - All interactive elements are keyboard accessible.
    - ARIA labels for action buttons and model columns.
    - High color contrast and readable font sizes.
11. **Optimistic UI Updates:**
    - Show user’s prompt immediately in the chat area while waiting for model responses.
12. **Customizable Model Selection:**
    - Allow users to toggle which models are shown in the chat (ModelToggle component).

**Optional Advanced Enhancements:**
- Column reordering (drag and drop)
- Model performance indicators (response time/status)
- Prompt history dropdown
- Animated transitions for new responses and UI changes

---

## 3. Screens/Pages

| Page/Screen         | Purpose                                                        |
|---------------------|----------------------------------------------------------------|
| Login/Register      | User authentication (login, registration, password reset)       |
| Dashboard           | Overview of user’s projects, recent chats, and quick actions    |
| Project List        | List, create, edit, delete projects                             |
| Project Detail      | View/edit project details, manage system instructions           |
| Chat                | Unified chat interface, send prompts, view LLM responses        |
| Chat History        | List and view past chat sessions and messages                   |
| Community Prompts   | Browse, search, and use public prompts                         |
| My Prompts          | Manage user’s own prompts (create, edit, delete, share)         |
| Settings            | User preferences, account settings                              |
| Not Found/Error     | 404 and error fallback pages                                    |

---

## 4. Key Reusable Components

| Component         | Props (examples)                                  | Description/Behavior                                  |
|-------------------|---------------------------------------------------|-------------------------------------------------------|
| Button            | `variant`, `onClick`, `disabled`, `children`      | Standard button, supports primary/secondary styles     |
| Input             | `type`, `value`, `onChange`, `label`, `error`     | Text, password, textarea, etc.                        |
| Modal             | `isOpen`, `onClose`, `title`, `children`          | Overlay dialog for forms, confirmations, etc.          |
| Card              | `title`, `children`, `actions`                    | For displaying projects, prompts, chat sessions, model responses |
| UserForm          | `onSubmit`, `initialValues`, `mode`               | Login/register/profile forms                           |
| ProjectForm       | `onSubmit`, `initialValues`                       | Create/edit project                                   |
| PromptForm        | `onSubmit`, `initialValues`                       | Create/edit prompt                                    |
| ChatInput         | `onSend`, `loading`, `disabled`                   | Prompt input with send button, fixed at bottom        |
| ChatMessage       | `message`, `model`, `timestamp`, `sender`, `actions` | Display a single message in chat, with model branding, icons, and action buttons |
| ModelToggle       | `models`, `selected`, `onToggle`                  | Enable/disable LLMs for chat                          |
| SystemInstructions| `value`, `onChange`                               | Edit project/system instructions                      |
| LoadingSpinner    | -                                                 | For async/loading states                              |
| ErrorAlert        | `message`, `onClose`                              | Display error messages                                |
| Pagination        | `page`, `totalPages`, `onChange`                  | For paginated lists                                   |
| FeedbackButton    | `onFeedback`, `modelId`, `messageId`              | Submit feedback for a model response                  |
| ShareButton       | `onShare`, `modelId`, `messageId`                 | Share a model response                                |

---

## 5. State Management Strategy
- **Global State (Zustand):**
  - Auth/user info, selected project, selected chat session, enabled models, theme
- **Local State (React/Component):**
  - Form inputs, modal open/close, local loading/error states
- **Async State (React Query):**
  - API data (projects, chats, prompts, models, usage)
  - Handles caching, background refresh, and error retries

---

## 6. API Integration

| Screen/Component      | API Endpoints Used                                              |
|----------------------|-----------------------------------------------------------------|
| Login/Register       | `POST /api/auth/register`, `POST /api/auth/login`                |
| Dashboard            | `GET /api/projects`, `GET /api/chatsessions`, `GET /api/models`  |
| Project List         | `GET /api/projects`, `POST /api/projects`, `DELETE /api/projects/{id}` |
| Project Detail       | `GET /api/projects/{id}`, `PATCH /api/projects/{id}`             |
| Chat                 | `POST /api/chatsessions`, `GET /api/chatsessions/{id}/messages`, `POST /api/chatsessions/{id}/messages`, `GET /api/models` |
| Chat History         | `GET /api/chatsessions`, `GET /api/chatsessions/{id}/messages`   |
| Community Prompts    | `GET /api/prompts/public`, `POST /api/prompts`                  |
| My Prompts           | `GET /api/prompts/mine`, `POST /api/prompts`, `PATCH /api/prompts/{id}`, `DELETE /api/prompts/{id}` |
| Settings             | `GET /api/users/me`, `PATCH /api/users/me/settings`              |

---

## 7. Data Input/Output
- **Forms:** All forms use controlled components with validation (React Hook Form). Errors shown inline.
- **Data Display:** Lists (projects, chats, prompts) are paginated. Chat messages are grouped by session and model, displayed in a grid layout.
- **User Interactions:**
  - Optimistic UI for prompt sending and toggling models
  - Loading spinners for async actions
  - Error alerts for failed requests
  - Accessible labels and keyboard navigation for all inputs
  - Action buttons (feedback/share) for each model response

---

## 8. UI/UX Considerations
- **Responsiveness:** Mobile-first design, flex/grid layouts, breakpoints for all major devices. Columns collapse or scroll on small screens.
- **Loading States:** Spinners and skeletons for async data, especially for model responses.
- **Error Handling:** Inline error messages, global error boundary, retry options.
- **Accessibility:** Semantic HTML, ARIA roles, keyboard navigation, color contrast (WCAG 2.1 AA).
- **Optimistic Updates:** For chat and prompt actions where possible.
- **Consistent Theming:** Light/dark mode toggle, accessible color palette.
- **Persistent Prompt Input:** Input bar always visible at the bottom.
- **Minimal Navigation:** Clean top bar, model branding/icons, essential actions only.
- **Action Buttons:** Feedback and share for each model response.

---

## 9. Routing Strategy
- **Library:** React Router
- **Approach:**
  - Public routes: Login/Register
  - Protected routes: All app features (require auth)
  - Nested routes for project and chat details
  - 404 Not Found fallback

---

This architecture, with the listed enhancements, ensures a pixel-perfect, highly polished, and user-friendly frontend for the LLM comparison platform, with clear separation of concerns and robust API integration.