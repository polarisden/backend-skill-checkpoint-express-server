# Q&A API - Question and Answer Platform

A RESTful API built with Express.js and PostgreSQL that allows users to create, read, update, and delete questions and answers. This API provides a complete backend solution for a Q&A platform with search functionality.

## Table of Contents

- [Features](#features)
- [Technologies Used](#technologies-used)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
  - [Questions](#questions)
  - [Answers](#answers)
- [Usage Examples](#usage-examples)
- [Project Structure](#project-structure)
- [Error Handling](#error-handling)
- [License](#license)

## Features

### Questions Management
- ✅ Create new questions with title, description, and category
- ✅ View all questions
- ✅ View a single question by ID
- ✅ Update question title, description, or category
- ✅ Delete questions
- ✅ Search questions by title or category

### Answers Management
- ✅ Create answers for specific questions (max 300 characters)
- ✅ View all answers for a specific question
- ✅ Delete answers
- ✅ Cascade delete: When a question is deleted, all its answers are automatically deleted

## Technologies Used

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Relational database
- **pg** - PostgreSQL client for Node.js
- **dotenv** - Environment variable management
- **nodemon** - Development auto-reload

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd backend-skill-checkpoint-express-server
```

2. Install dependencies:
```bash
npm install
```

## Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE skill_checkpoint;
```

2. Create the `questions` table:
```sql
CREATE TABLE questions (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

3. Create the `answers` table with foreign key constraint:
```sql
CREATE TABLE answers (
  id SERIAL PRIMARY KEY,
  question_id INTEGER NOT NULL,
  content TEXT NOT NULL CHECK (LENGTH(content) <= 300),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);
```

## Environment Variables

Create a `.env` file in the root directory:

```env
CONNECTION_STRING=postgresql://username:password@localhost:5432/skill_checkpoint
```

Replace `username` and `password` with your PostgreSQL credentials.

## Running the Application

### Development Mode
```bash
npm start
```

The server will start on `http://localhost:4000` with auto-reload enabled via nodemon.

### Production Mode
```bash
node app.mjs
```

## API Endpoints

### Questions

#### Create a Question
```http
POST /questions
Content-Type: application/json

{
  "title": "What is the capital of France?",
  "description": "This is a basic geography question asking about the capital city of France.",
  "category": "Geography"
}
```

**Response:** `201 Created`
```json
{
  "message": "Question created successfully."
}
```

#### Get All Questions
```http
GET /questions
```

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": 1,
      "title": "What is the capital of France?",
      "description": "This is a basic geography question...",
      "category": "Geography",
      "created_at": "2026-02-04T10:30:00.000Z",
      "updated_at": "2026-02-04T10:30:00.000Z"
    }
  ]
}
```

#### Get a Single Question
```http
GET /questions/:questionId
```

**Response:** `200 OK`
```json
{
  "data": {
    "id": 1,
    "title": "What is the capital of France?",
    "description": "This is a basic geography question...",
    "category": "Geography"
  }
}
```

**Error:** `404 Not Found` if question doesn't exist

#### Search Questions
```http
GET /questions/search?title=France&category=Geography
```

**Query Parameters:**
- `title` (optional): Search by question title (case-insensitive, partial match)
- `category` (optional): Search by category (case-insensitive, partial match)
- At least one parameter is required

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": 1,
      "title": "What is the capital of France?",
      "description": "This is a basic geography question...",
      "category": "Geography"
    }
  ]
}
```

**Error:** `400 Bad Request` if no search parameters provided

#### Update a Question
```http
PUT /questions/:questionId
Content-Type: application/json

{
  "title": "What is the capital city of France?",
  "description": "Updated description",
  "category": "Geography"
}
```

**Response:** `200 OK`
```json
{
  "message": "Question updated successfully."
}
```

**Error:** `404 Not Found` if question doesn't exist

#### Delete a Question
```http
DELETE /questions/:questionId
```

**Response:** `200 OK`
```json
{
  "message": "Question post has been deleted successfully."
}
```

**Error:** `404 Not Found` if question doesn't exist

**Note:** All answers associated with this question will be automatically deleted (CASCADE).

### Answers

#### Create an Answer
```http
POST /questions/:questionId/answers
Content-Type: application/json

{
  "content": "The capital of France is Paris."
}
```

**Response:** `201 Created`
```json
{
  "message": "Answer created successfully."
}
```

**Errors:**
- `400 Bad Request` if content is missing
- `404 Not Found` if question doesn't exist
- `400 Bad Request` if content exceeds 300 characters

#### Get All Answers for a Question
```http
GET /questions/:questionId/answers
```

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": 1,
      "question_id": 1,
      "content": "The capital of France is Paris.",
      "created_at": "2026-02-04T10:35:00.000Z"
    }
  ]
}
```

#### Delete an Answer
```http
DELETE /answers/:answerId
```

**Response:** `200 OK`
```json
{
  "message": "Answer has been deleted successfully."
}
```

**Error:** `404 Not Found` if answer doesn't exist

## Usage Examples

### Example 1: Creating a Question and Answer

1. Create a question:
```bash
curl -X POST http://localhost:4000/questions \
  -H "Content-Type: application/json" \
  -d '{
    "title": "What is Node.js?",
    "description": "Can someone explain what Node.js is and what it is used for?",
    "category": "Software"
  }'
```

2. Create an answer (assuming question ID is 1):
```bash
curl -X POST http://localhost:4000/questions/1/answers \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Node.js is a JavaScript runtime built on Chrome V8 engine. It allows you to run JavaScript on the server side."
  }'
```

### Example 2: Searching Questions

Search for questions about "JavaScript":
```bash
curl "http://localhost:4000/questions/search?title=JavaScript"
```

Search by category:
```bash
curl "http://localhost:4000/questions/search?category=Software"
```

## Project Structure

```
backend-skill-checkpoint-express-server/
├── app.mjs                          # Application entry point
├── routes/
│   ├── questions.mjs                # Question routes and handlers
│   └── answers.mjs                  # Answer routes and handlers
├── middlewares/
│   └── createQuestionValidation.mjs # Request validation middleware
├── utils/
│   └── db.mjs                       # Database connection pool
├── .env                             # Environment variables (not in git)
├── .gitignore                       # Git ignore file
├── package.json                     # Project dependencies
└── README.md                        # This file
```

## Error Handling

The API uses standard HTTP status codes:

- `200 OK` - Successful GET, PUT, DELETE requests
- `201 Created` - Successful POST requests
- `400 Bad Request` - Invalid request data or missing required fields
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server-side errors

All error responses follow this format:
```json
{
  "message": "Error description here"
}
```

## Validation Rules

### Questions
- `title` - Required, non-empty string
- `description` - Required, non-empty string
- `category` - Required, non-empty string

### Answers
- `content` - Required, non-empty string, maximum 300 characters

### Search
- At least one of `title` or `category` query parameters is required
- Both parameters support partial, case-insensitive matching

## Database Constraints

- Questions must have a valid `title`, `description`, and `category`
- Answers must reference an existing question (foreign key constraint)
- Answers are limited to 300 characters (database constraint)
- Deleting a question automatically deletes all its answers (CASCADE)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Author

Your Name - [GitHub Profile](https://github.com/polarisden)

## Acknowledgments

- Express.js documentation
- PostgreSQL documentation
- Node.js community

---

**Note:** This is a backend API project. For a complete Q&A platform, you would need to build a frontend application that consumes this API.
