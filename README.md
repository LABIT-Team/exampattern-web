# ExamPattern AI

**Assessment intelligence for students and instructors.**

ExamPattern AI analyzes past examination papers to show recurring topics,
question patterns, and syllabus coverage across years. It reports historical
trends; it does **not** predict future exam questions.

> **Project status:** System Analysis phase for a six-person capstone project.

## Frontend

This repository contains the React frontend. The backend and AI are developed
in the [Exam-Pattern repository](https://github.com/LABIT-Team/Exam-Pattern).

### Getting started

Install Git, Node.js (current LTS), and npm. Then run:

```bash
npm install
npm run dev
```

Open the local address printed in the terminal.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Build the production app |
| `npm run preview` | Preview the production build |
| `npm run lint` | Check the code with Oxlint |

The app currently uses the React and Vite starter. Product screens and API
integration are still to be built.

### Frontend structure

Features are organized by role and shared responsibility:

```text
src/
├── shared/
│   ├── layout/
│   ├── login/
│   └── api-client/
├── instructor/       # Role 5
├── student/          # Role 6
└── mocks/            # Frontend mocks copied from contracts/
```

- `src/shared/` contains layout, login, and API client code shared by Roles 5
  and 6.
- `src/instructor/` contains Role 5 instructor features.
- `src/student/` contains Role 6 student features.
- `src/mocks/` contains frontend mocks copied from the `contracts/` repository.

#### Contract workflow

`contracts/` is the single source of truth for API and mock contracts. Submit
contract changes as a pull request and get review from every affected role
before updating the frontend mocks in `src/mocks/`.

## Product overview

Students can use past papers to understand which syllabus topics have appeared
before. Instructors can review exam papers and check whether questions cover
the syllabus in a balanced way.

### Planned capabilities

- Upload text-based or scanned PDF exam papers.
- Extract questions from PDFs, using OCR for scanned pages.
- Classify each question against the course syllabus.
- Show frequently examined concepts and topic coverage.
- Show historical topic trends without presenting them as predictions.
- Process uploads in the background and return a job ID and status.

### Users and permissions

| Role | Group | Capabilities |
| --- | --- | --- |
| Student | Student / Tutor | Upload papers, check their own upload status, and view concepts, coverage, and trends |
| Tutor / Study Group | Student / Tutor | Same as Student |
| Instructor | Instructor / Admin | Student capabilities, plus syllabus management, paper review and approval, and access to all uploads |
| Administrator | Instructor / Admin | Same as Instructor |
| Background Worker | System | Process queued jobs, including question extraction, OCR, and topic classification |

### Use cases

| ID | Use case | Who |
| --- | --- | --- |
| UC-01 | Upload an exam paper and receive a job ID and status | All users |
| UC-02 | Extract questions from a PDF, including OCR scans | Background Worker |
| UC-03 | Classify questions by topic | Background Worker |
| UC-04 | View frequently examined concepts | All users |
| UC-05 | Analyze topic coverage | All users |
| UC-06 | View historical trends | All users |
| UC-07 | Manage the syllabus | Instructor / Admin |
| UC-08 | Check upload status; students and tutors see only their own uploads | All users |
| UC-09 | Review and approve papers | Instructor / Admin |

### Processing workflow

1. A user uploads a PDF (UC-01). The system queues a job and returns its ID and
   `Queued` status.
2. A background worker extracts questions and runs OCR on scanned pages
   (UC-02).
3. The AI model classifies each question against a syllabus topic (UC-03).
4. An Instructor or Administrator reviews and approves or rejects the result
   (UC-09). Papers uploaded by staff are approved automatically.
5. Approved papers contribute to concept, coverage, and trend views
   (UC-04–UC-06).
6. Users can check progress at any time with the job ID (UC-08).

### Statuses

| Processing status | Review status |
| --- | --- |
| Queued, Processing, Completed, Failed | Pending Review, Approved, Rejected |

## Analysis documentation

The System Analysis deliverable is in `docs/`:

- `ExamPattern_AI_Use_Case_Diagram_and_Descriptions.pdf` contains the use-case
  diagram and descriptions, including preconditions, main and alternative
  flows, and postconditions.

<details>
<summary>Use case diagram source (PlantUML)</summary>

```plantuml
@startuml
title ExamPattern AI - Use Case Diagram
left to right direction

actor User as U
actor Staff as SF
actor Student as S
actor :Tutor / Study Group: as T
actor Instructor as I
actor Administrator as A
actor :Background Worker: as W

U <|-- S
U <|-- T
U <|-- SF
SF <|-- I
SF <|-- A

rectangle "ExamPattern AI" {
  usecase (UC-01 Upload Exam Paper) as UC1
  usecase (UC-02 Extract Questions from PDF\n(incl. OCR scans)) as UC2
  usecase (UC-03 Classify Questions by Topic) as UC3
  usecase (UC-04 View Frequently Examined Concepts) as UC4
  usecase (UC-05 Analyze Topic Coverage) as UC5
  usecase (UC-06 View Trends) as UC6
  usecase (UC-07 Manage Syllabus) as UC7
  usecase (UC-08 Check Status) as UC8
  usecase (UC-09 Review / Approve) as UC9
}

U --> UC1
U --> UC8
U --> UC4
U --> UC5
U --> UC6
SF --> UC7
SF --> UC9
W --> UC2
W --> UC3

UC1 .> UC2 : <<include>>
UC1 .> UC3 : <<include>>
@enduml
```

</details>

## Assumptions

- Users sign in with one of the four roles so the system can enforce
  permissions.
- Papers uploaded by a Student or Tutor remain pending until an Instructor or
  Administrator approves them.
- Concept, coverage, and trend views use approved papers only.
- A course must have a syllabus before its papers can be classified.
- A historical trend requires at least two approved papers from different
  years for the same course.

## Team and academic context

This is a six-person Software Engineering capstone project at Addis Ababa
Science and Technology University (AASTU). The System Analysis work documented
here covers Member 4's stakeholder and use-case analysis.
