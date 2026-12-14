# Pratyaksh Ayurveda — Local Content Import Guide

This guide explains how to import proprietary course materials, question banks, videos, and study notes into the local development replica.

---

## 1. Importing Questions via Admin CMS (`/admin`)

The local application features an administrative interface accessible directly at:
`http://localhost:3001/admin`

### 1.1 JSON Import Format
Paste an array of question objects into the **Import Questions** tab:

```json
[
  {
    "question": "According to Acharya Charaka, which is the Pradhana Karana for Smriti?",
    "optionA": "Sattva Guna",
    "optionB": "Pranayama",
    "optionC": "Drishtha-Shruta-Anubhuta Smaranat",
    "optionD": "Medhya Rasayana Sevana",
    "correctOption": "C",
    "subject": "Samhita & Siddhant",
    "explanation": "Charaka Shareera 1 explains the 8 causes of Smriti including Drishtha-Shruta-Anubhuta Smaranat.",
    "reference": "Charaka Samhita, Shareera Sthana 1/148"
  }
]
```

Click **Import into Database**. Questions will be saved directly to SQLite and become immediately available in:
- The **Practice Mode Engine** (`/practice-mode`)
- The **Mock Examination Simulator** (`/exam-mode/:id`)

---

## 2. Adding Video Lectures & Study Documents

### 2.1 Video Files
1. Place local MP4 or WebM video files into:
   ```
   public/assets/videos/
   ```
2. In the database (or via SQLite browser), set the `video_url` column in the `lessons` table:
   ```sql
   UPDATE lessons SET video_url = '/assets/videos/charaka_sutra_01.mp4' WHERE id = 'les_chap_sutra_1';
   ```

### 2.2 Study Notes (PDF)
1. Place PDF files into:
   ```
   public/assets/documents/
   ```
2. Update the `notes_url` column in the `lessons` table:
   ```sql
   UPDATE lessons SET notes_url = '/assets/documents/charaka_sutra_notes.pdf' WHERE id = 'les_chap_sutra_1';
   ```

---

## 3. Creating New Courses via Admin Panel

1. Open `http://localhost:3001/admin`.
2. Under **Add New Course**, specify:
   - Course Title (e.g. `Ayurdeeksha 4.0`)
   - Category (`AIAPGET`, `BAMS I-III`, `Graduates`, or `Practicing Vaidya`)
   - Description and syllabus highlights
   - Price and Discount Price
3. Click **Save Course to SQLite**.
4. The course will immediately appear in `/courses`, `/course-category`, and the home page.

---

## 4. Direct SQLite Database Inspection

You can directly query or edit the database using standard tools (such as SQLite Viewer, DBeaver, or the CLI):
```bash
sqlite3 database.sqlite
```
Schema definitions and seed functions are maintained in `server/db.js`.

