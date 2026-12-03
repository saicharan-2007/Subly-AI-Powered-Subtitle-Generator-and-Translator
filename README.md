# Subly – AI-Powered Subtitle Generator and Translator

<p align="center">
  <strong>Turn audio and video into accurate, multilingual subtitles using Artificial Intelligence.</strong>
</p>

<p align="center">
  <a href="https://subly-ai.onrender.com">Live Application</a> ·
  <a href="https://github.com/saicharan-2007/Subly-AI-Powered-Subtitle-Generator-and-Translator">GitHub Repository</a>
</p>

---

## 1. Project Overview

Subly is an AI-powered web application that automatically generates subtitles from audio and video files. It uses advanced speech recognition technology to convert spoken content into text with timestamps and provides multilingual translation to make content accessible to a wider audience.

The platform allows users to upload media files, select their spoken and target languages, generate subtitles, preview the results, and download them in different subtitle formats.

Subly also includes individual user authentication and cloud-based project history management, allowing users to securely access their saved subtitle projects.

## 2. Problem Statement

Creating subtitles manually is a time-consuming process that requires listening to audio or video content, typing the spoken words, synchronizing timestamps, and translating the content when necessary.

This process can be difficult for content creators, students, educators, and people working with multilingual media.

Subly aims to simplify this process by combining artificial intelligence, speech recognition, language translation, and cloud-based storage in one platform.

## 3. Project Objectives

- Automate subtitle generation from audio and video files.
- Convert speech into readable text using AI-powered transcription.
- Generate subtitles with appropriate timestamps.
- Support translation into multiple languages.
- Provide subtitle preview and download functionality.
- Implement secure user registration and authentication.
- Store individual users' subtitle project history in a cloud database.
- Develop an accessible and user-friendly web application.

## 4. Key Features

### AI-Powered Speech Recognition
Uses AssemblyAI to process uploaded media and identify spoken words.

### Automatic Subtitle Generation
Converts recognized speech into subtitle segments with timestamps.
<img width="2541" height="1447" alt="image" src="https://github.com/user-attachments/assets/1d36afbe-e1f8-4e71-a463-c7f066cd9d02" />


### Multilingual Translation
Uses Google Gemini AI to translate subtitle text into the selected target language.

### Subtitle Preview
Displays generated subtitles in an organized interface before downloading.

### Multiple Download Formats
Supports:
- SRT – SubRip Subtitle
- VTT – Web Video Text Tracks
- TXT – Plain Text Transcript

### User Authentication
Provides:
- User registration
- Email verification
- Email and password login
- Individual user sessions
- Logout functionality

### Cloud-Based Project History
Uses Supabase to save subtitle project information, including:
- Original file name
- Language
- Caption count
- Subtitle segments
- Creation date and time

### User Data Protection
Uses Supabase Row Level Security (RLS) policies to ensure authenticated users can access only their own saved subtitle history.

## 5. Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Webpage structure |
| CSS3 | User interface and styling |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend server and API routes |
| Multer | Media file upload handling |
| AssemblyAI API | Speech recognition and transcription |
| Google Gemini API | Subtitle translation |
| Supabase Auth | User registration and login |
| Supabase Database | Subtitle project history |
| Git and GitHub | Source code management |
| Render | Cloud application hosting |
| Visual Studio Code | Development environment |

## 6. System Architecture

The application follows a frontend–backend architecture.

1. The user accesses the Subly website and signs in.
2. The frontend sends the uploaded media file to the Node.js backend.
3. The backend uploads the media to AssemblyAI for transcription.
4. AssemblyAI returns recognized speech and word-level timestamps.
5. The backend organizes the recognized words into subtitle segments.
6. If translation is requested, the subtitle text is sent to Google Gemini.
7. The generated subtitle segments are returned to the frontend.
8. The backend verifies the user's Supabase authentication token.
9. The subtitle project information is saved in Supabase.
10. Users can view their saved project history after signing in again.

## 7. API Integration and Their Purpose

Subly uses external APIs to provide its AI and cloud functionality.

### AssemblyAI API

**Purpose: Speech Recognition and Transcription**

AssemblyAI converts uploaded audio and video content into text.

It is responsible for:
- Recognizing spoken words.
- Detecting the spoken language when automatic detection is selected.
- Providing word-level timestamps.
- Returning transcription results to the backend.

Without this API, Subly cannot perform its current AI-powered speech transcription.

### Google Gemini API

**Purpose: AI-Powered Language Translation**

Google Gemini translates the generated subtitle segments into the selected target language.

It is responsible for:
- Translating subtitle text.
- Preserving the original meaning.
- Producing concise subtitle lines.
- Returning translated text in the required structured format.

Gemini is only needed when the user requests a language different from the detected or selected spoken language.

### Supabase API

**Purpose: Authentication and Cloud Database**

Supabase provides the application's authentication and database services.

It is responsible for:
- User registration and login.
- Email verification.
- Managing authenticated user sessions.
- Storing subtitle project history.
- Retrieving saved projects.
- Enforcing user-specific database access through Row Level Security.

## 8. Database Design

Subly uses a Supabase PostgreSQL database.

### Table: subtitle_history

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Unique project identifier |
| user_id | UUID | Identifies the project owner |
| file_name | TEXT | Original uploaded file name |
| language | TEXT | Subtitle language |
| caption_count | INTEGER | Number of subtitle segments |
| segments | JSONB | Generated subtitle segments |
| created_at | TIMESTAMPTZ | Project creation timestamp |

### Database Security

Row Level Security (RLS) is enabled on the subtitle_history table.

The application uses policies that allow authenticated users to:
- Insert their own subtitle history.
- Read only their own subtitle history.

The database associates each saved project with the authenticated user's ID.

**Note:** The application saves subtitle project information and generated subtitle segments, not the original uploaded media file.

## 9. API Keys and Environment Variables

Subly requires API credentials to communicate with external services.

The following environment variables are configured on the backend:

| Environment Variable | Purpose |
|---|---|
| ASSEMBLYAI_API_KEY | Connects to AssemblyAI for transcription |
| GEMINI_API_KEY | Connects to Google Gemini for translation |
| SUPABASE_URL | Identifies the Supabase project |
| SUPABASE_PUBLISHABLE_KEY | Allows the application to communicate with Supabase |

### Why are API keys necessary?

API keys authenticate the application with external service providers. They allow Subly to request transcription, translation, authentication, and database operations.

Without the required credentials, the corresponding external services cannot be accessed.

### API Key Security

- Private AI provider keys are stored in backend environment variables.
- Local development credentials are stored in a `.env` file.
- The `.env` file is excluded from GitHub using `.gitignore`.
- Production environment variables are configured securely in Render.
- The Supabase publishable key is intended for application use and is not equivalent to a secret/service-role key.
- Supabase Row Level Security protects user-specific database records.

Never upload private API keys or secret/service-role keys to GitHub.

## 10. Installation and Local Setup

### Requirements

- Node.js
- npm
- Visual Studio Code
- AssemblyAI API key
- Google Gemini API key
- Supabase project credentials

### Step 1: Clone the Repository

```bash
git clone https://github.com/saicharan-2007/Subly-AI-Powered-Subtitle-Generator-and-Translator.git
```

### Step 2: Open the Project

```bash
cd Subly-AI-Powered-Subtitle-Generator-and-Translator
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Add your own credentials:

```env
PORT=3000
ASSEMBLYAI_API_KEY=your_assemblyai_api_key
GEMINI_API_KEY=your_gemini_api_key
SUPABASE_URL=your_supabase_project_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Never commit the actual `.env` file to GitHub.

### Step 5: Start the Application

```bash
npm start
```

### Step 6: Open the Application

```text
http://localhost:3000
```

## 11. Cloud Deployment

Subly is deployed using Render.

**Live Application:**  
https://subly-ai.onrender.com

**Source Code:**  
https://github.com/saicharan-2007/Subly-AI-Powered-Subtitle-Generator-and-Translator

Deployment process:

1. Source code is maintained in GitHub.
2. GitHub repository is connected to Render.
3. Render installs the required npm dependencies.
4. The application starts using `npm start`.
5. API credentials are configured through Render environment variables.
6. Render hosts the Node.js application and provides a public HTTPS URL.

The deployed application uses Supabase for authentication and project history.

## 12. Application Workflow

**User Registration → Email Verification → Login → Media Upload → AI Transcription → Subtitle Generation → Optional Translation → Preview → Download → Cloud History Storage**

## 13. Testing

The following application functions have been tested during development:

- User registration and email verification.
- User login and logout.
- Audio and video file upload.
- AI-based transcription.
- Subtitle generation and preview.
- Subtitle translation.
- Subtitle download in supported formats.
- Supabase project history integration.
- User-specific database access.
- Local application execution.
- Cloud deployment on Render.

## 14. Future Enhancements

Potential improvements include:

- Subtitle editing directly within the application.
- More subtitle customization options.
- Improved subtitle timing and synchronization.
- Video playback with subtitle preview.
- Support for additional export formats.
- Search and management of saved projects.
- Improved error handling and processing progress.
- More advanced media processing capabilities.

## 15. Conclusion

Subly demonstrates how artificial intelligence and modern web technologies can be integrated to solve a practical problem in media accessibility.

By combining speech recognition, AI-powered translation, user authentication, and cloud-based project management, the application provides a convenient platform for generating and managing multilingual subtitles.

The project demonstrates practical implementation of frontend development, backend programming, API integration, database management, authentication, and cloud deployment.

---

## 16. Project Information

**Project Name:** Subly – AI-Powered Subtitle Generator and Translator

**Project Type:** Full-Stack Web Application

**Domain:** Artificial Intelligence and Web Development

**Frontend:** HTML, CSS, JavaScript

**Backend:** Node.js and Express.js

**Database:** Supabase PostgreSQL

**AI Services:** AssemblyAI and Google Gemini

**Hosting:** Render

**Source Code:** https://github.com/saicharan-2007/Subly-AI-Powered-Subtitle-Generator-and-Translator

**Live Demo:** https://subly-ai.onrender.com

---

<p align="center">
  Developed as an academic project.
</p>
