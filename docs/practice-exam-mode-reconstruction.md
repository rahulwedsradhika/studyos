# Practice Mode & Exam Mode Reconstruction

## Visual and Functional Comparison

The 2026 student platform provides two distinct, specialized modes for test engagement:

```mermaid
flowchart TD
    ChapterDetails["Chapter Details Tab: Practice Test"]
    ExamModeBtn["Exam Mode Button"]
    PracticeModeBtn["Practice Mode Button"]
    ExamSim["Exam Simulator (#/student/exam-mode/:id)"]
    PracticePlayer["Practice Mode Player (#/student/quiz-practice/:id)"]

    ChapterDetails --> ExamModeBtn
    ChapterDetails --> PracticeModeBtn
    ExamModeBtn --> ExamSim
    PracticeModeBtn --> PracticePlayer

    subgraph Exam Features
        ExamSim --> Timer["Real-Time Countdown Timer"]
        ExamSim --> Palette["Color-Coded Question Palette"]
        ExamSim --> Review["Mark for Review & Clear Response"]
        ExamSim --> Ephemeral["Ephemeral In-Memory Evaluation"]
    end

    subgraph Practice Features
        PracticePlayer --> Bilingual["Bilingual Hindi & English Question"]
        PracticePlayer --> InstantColor["Instant Red/Green Answer Feedback"]
        PracticePlayer --> ClassicalRef["Classical Commentary Citation (Cha. Su.1/ 64)"]
        PracticePlayer --> PrevNext["Linear Previous / Next Navigation"]
    end
```

---

## Key Differences

| Feature | Practice Mode (`#/student/quiz-practice/:id`) | Exam Mode (`#/student/exam-mode/:id`) |
| :--- | :--- | :--- |
| **Purpose** | Self-paced learning, memorization, and immediate verse review. | Formal time-bound mock exam simulation. |
| **Feedback Timing** | Instantaneous upon choosing an option. | Delivered only after complete exam submission. |
| **Option Styling** | Turns green with `✓` on correct, or red with `✗` on error. | Highlights radio selection in blue/gray palette. |
| **Commentary Citations** | Displayed immediately below options (e.g. `Cha. Su.1/ 64`). | Shown in final detailed results review. |
| **Timer** | None. Learner proceeds at their own pace. | Strict countdown timer with automatic submission on expiration. |
| **Question Palette** | Previous / Next buttons. | 1 to N grid with Answered, Marked, Unanswered, Not Visited counts. |
| **Attempt Storage** | Purely in-memory client state. | Ephemeral server evaluation (`inMemoryAttempts`), zero DB writes. |

