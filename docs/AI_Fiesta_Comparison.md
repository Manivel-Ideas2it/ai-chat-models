# AI Fiesta vs. Open-Source LLM Comparison Platform

## 1. Overview
This document compares the features, business rules, and requirements of the commercial AI Fiesta platform and our open-source, free LLM comparison application.

---

## 2. Feature Comparison Table

| Feature                                 | AI Fiesta         | Open-Source LLM App        |
|------------------------------------------|-------------------|----------------------------|
| Unified chat interface                   | Yes               | Yes                        |
| Multiple LLMs, side-by-side comparison   | Yes               | Yes                        |
| Prompt enhancement                       | Yes               | Yes                        |
| Custom projects/system instructions      | Yes               | Yes                        |
| Model toggle (enable/disable per chat)   | Yes               | Yes                        |
| User authentication/accounts             | Yes               | Yes                        |
| Chat history per user                    | Yes               | Yes                        |
| Community prompt sharing/promptbook      | Yes (paid only)   | Yes (all users)            |
| Settings page                            | Yes               | Yes                        |
| Usage limits (token-based)               | Yes               | Yes (free, not paywalled)  |
| Web and mobile access                    | Yes               | Yes (planned)              |
| Image generation                         | Yes               | No                         |
| Audio transcription                      | Yes               | No                         |
| Payment/subscription                     | Yes               | No (fully free)            |
| Proprietary/premium LLMs (GPT-5, etc.)   | Yes               | No (open-source only)      |
| Refund/cancellation policies             | Yes               | No (not needed)            |
| Mobile apps (Android/iOS)                | Yes               | Web/mobile planned         |

---

## 3. Business Rules & Constraints

- **AI Fiesta:**
  - Requires payment/subscription for full access.
  - Some features (community, promptbook) are gated for paid users.
  - Integrates proprietary/premium LLMs.
  - Has refund and cancellation policies.

- **Open-Source LLM App:**
  - All features are free and open to all authenticated users.
  - Only open-source/free LLMs are available.
  - No payment, subscription, or refund logic required.
  - Community features are open to all users.

---

## 4. Non-Functional Requirements

- **Both platforms:**
  - Emphasize performance, scalability, security, usability, and accessibility.
  - Aim for modern, intuitive UI/UX.
  - Support for web and mobile access (dedicated apps for AI Fiesta, planned for open-source app).

- **Open-Source LLM App:**
  - Explicitly targets WCAG 2.1 AA accessibility compliance.
  - Focuses on robust error handling and high reliability.

---

## 5. Data Models/Entities (High-Level)

Both platforms require:
- Users
- Chat sessions
- Messages
- Projects
- Prompts
- Models
- Usage tracking

The open-source app is explicit about these entities and their relationships in its PRD.

---

## 6. What’s Missing in the Open-Source App (Compared to AI Fiesta)

- **Image Generation**
- **Audio Transcription**
- **Dedicated Mobile Apps** (web/mobile access is planned, but not as native apps)
- **Premium/Proprietary LLMs** (only open-source models are included)
- **Payment/Subscription Management** (intentionally omitted)
- **Refund/Cancellation Policies** (not needed)

---

## 7. Potential Future Enhancements
- Add image generation and audio transcription for full feature parity.
- Develop dedicated mobile apps (React Native, etc.).
- Integrate more open-source LLMs as they become available.
- Advanced analytics, real-time collaboration, and localization.

---

## 8. Summary
- The open-source LLM comparison app captures all core productivity and comparison features of AI Fiesta, except for image/audio features and payment logic.
- All features are free and accessible to all users, with a focus on transparency, accessibility, and community.