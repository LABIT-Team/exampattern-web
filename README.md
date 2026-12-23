# exampattern-web 
ExamPattern AI: Assessment Intelligence
ExamPattern AI is a web-based AI system that analyzes previous examination papers. It finds recurring topics, question patterns, and frequently examined concepts, and shows how well each course topic is covered across the years.
Project status: System Analysis phase (capstone project, group of six).
Why this project
Students often prepare for exams without knowing which topics are examined most. Instructors find it hard to check whether an exam covers the syllabus in a balanced way. ExamPattern AI turns a collection of past papers into clear, topic-level information for both groups.
Main features
PDF exam paper upload (text-based PDFs and scanned papers).
Question extraction from the uploaded PDF, with OCR for scanned pages.
AI-based topic classification of every question against the course syllabus.
Identification of frequently examined concepts.
Topic coverage analysis compared with the syllabus.
Historical trend-based prediction of topic coverage.
Uploads are processed in the background. The system returns a job ID and a status right away, and the user can check progress later.
Users and permissions
Role
Group
What they can do
Student
Student / Tutor
Upload papers, check the status of their own uploads, view concepts, coverage, and trends
Tutor / Study Group
Student / Tutor
Same as Student
Instructor
Instructor / Admin
Everything above, plus manage the syllabus, review and approve papers, and check all uploads
Administrator
Instructor / Admin
Same as Instructor
Background Worker
System
Runs the queued jobs: question extraction (with OCR) and topic classification
Use cases
ID
Use case
Who
UC-01
Upload Exam Paper (returns a job ID and status, not instant results)
All users
UC-02
Extract Questions from PDF (accepts OCR scans)
Background Worker
UC-03
Classify Questions by Topic
Background Worker
UC-04
View Frequently Examined Concepts
All users
UC-05
Analyze Topic Coverage
All users
UC-06
View Trends
All users
UC-07
Manage Syllabus
Instructor / Admin
UC-08
Check Status
All users (students and tutors see only their own uploads)
UC-09
Review / Approve
Instructor / Admin
How it works
A user uploads a PDF (UC-01). The system queues a job and returns a job ID with the status Queued.
The background worker extracts the questions, running OCR on scanned pages (UC-02).
The AI model classifies each question into a syllabus topic (UC-03).
An Instructor or Administrator reviews the result and approves or rejects the paper (UC-09). Papers uploaded by staff are approved automatically.
Approved papers feed the concept, coverage, and trend views (UC-04 to UC-06).
At any time the user can follow the progress with the job ID (UC-08).
Statuses
Processing status: Queued, Processing, Completed, Failed
Review status: Pending Review, Approved, Rejected
Documentation
The System Analysis deliverable for this part is in docs/:
ExamPattern_AI_Use_Case_Diagram_and_Descriptions.pdf has the use case diagram and the detailed description of each use case (preconditions, main flow, alternative flows, postconditions).
<details> <summary>Use case diagram source (PlantUML)</summary>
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
</details>
Assumptions
Users sign in with one of the four roles, so the system can check permissions.
Papers uploaded by a Student or Tutor stay in Pending Review until an Instructor or Administrator approves them.
The concept, coverage, and trend views use approved papers only.
A course must have a syllabus (a list of topics) before its papers can be classified.
A trend estimate needs at least two approved papers of the same course from different years.
Team
A group of six students. This README covers the work of Member 4: Stakeholder and Use Case Analysis.
Academic context
Capstone project, Software Engineering, Addis Ababa Science and Technology University (AASTU).

## Frontend structure

The frontend is organized by role and shared responsibility:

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

- `src/shared/` contains layout, login, and API client code used by Roles 5 and 6.
- `src/instructor/` contains Role 5 instructor features.
- `src/student/` contains Role 6 student features.
- `src/mocks/` contains frontend mocks copied from the `contracts/` repository.

### Contract workflow

`contracts/` is the single source of truth for API and mock contracts. A contract
change must be submitted as a pull request and reviewed by every affected role
before the frontend mocks in `src/mocks/` are updated.
