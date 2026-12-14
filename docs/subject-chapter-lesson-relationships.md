# Subject-Chapter-Lesson Relationships & Entity Architecture

## Entity Schema & Linkages

```mermaid
erDiagram
    COURSE ||--o{ SUBJECT : contains
    SUBJECT ||--o{ MODULE_STHANA : groups
    MODULE_STHANA ||--o{ CHAPTER : includes
    CHAPTER ||--o{ VIDEO_LECTURE : delivers
    CHAPTER ||--o{ NOTE_DOCUMENT : provides
    CHAPTER ||--o{ PRACTICE_TEST : evaluates
    PRACTICE_TEST ||--o{ QUESTION : contains

    COURSE {
        string id PK
        string name
        string category_id
        string img
    }

    SUBJECT {
        string id PK
        string course_id FK
        string name
        string detail
        string img
    }

    MODULE_STHANA {
        string id PK
        string subject_id FK
        string name
        string detail
    }

    CHAPTER {
        string id PK
        string module_id FK
        string subject_id FK
        string name
        string description
        string faculty
        string img
    }

    VIDEO_LECTURE {
        string id PK
        string chapter_id FK
        string title
        string duration
        string bunny_id
    }

    PRACTICE_TEST {
        string id PK
        string title
        int total_questions
        int total_marks
    }
```

### Relationship Rules
1. A Course contains multiple Subjects.
2. Each Subject groups its curriculum into Modules representing Samhita sections or Sthanas (e.g. `Sutra Sthana`, `Vimana Sthana`, `Nidana Sthana`).
3. Each Module contains up to 30 Adhyayas (Chapters), each with its authentic illustrated banner and faculty assignment.
4. Each Chapter links to:
   - Specific video lectures streamed directly via Bunny CDN embed (`mediadelivery.net/330113/<bunny_id>`)
   - Classical commentary PDF documents
   - Authentic practice test papers with dedicated Basics and Advanced question sets.

