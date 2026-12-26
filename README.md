# 🐍 PyAI Mentor Pro

A comprehensive AI-powered learning platform for mastering Python, Data Science, Machine Learning, and AI. Built with React 18 + Vite 5 + Tailwind CSS, deployable to Vercel.

![Python](https://img.shields.io/badge/Python-Learning-3776AB?style=flat-square&logo=python)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)
![Tailwind](https://img.shields.io/badge/Tailwind-3-38B2AC?style=flat-square&logo=tailwindcss)

## ✨ Features

### 📚 Learning Modules

- **📖 Learning Path** - Structured 9-phase curriculum from Python basics to expert-level AI
- **📚 Concept Library** - AI-generated lessons with code examples and explanations
- **🔗 Learning Resources** - Hand-picked articles, videos, visualizers and practice problems for every topic, DSA category and ML model
- **🧮 DSA Problem Bank** - Data structures & algorithms practice across 10 categories
- **🤖 ML Model Explorer** - 25+ ML models with interactive explanations
- **🗒️ My Notes** - Upload PDFs, PowerPoint files, images and text, and search them by meaning
- **🎓 AI Tutor** - Chat with an AI tutor, or get answers from your own notes with sources (RAG)
- **📝 Practice Questions** - MCQ, coding, conceptual, and true/false questions
- **⚡ Flashcards** - SM-2 spaced repetition for long-term retention
- **💼 Interview Prep** - Mock interviews with AI feedback
- **📊 Case Studies** - Real-world project implementations
- **📋 Cheat Sheets** - Quick reference guides
- **💻 Code Playground** - Practice Python with AI execution

### 🎯 9-Phase Curriculum

1. **Python Fundamentals** - Syntax, data types, control flow, functions
2. **Math & Statistics for AI** - Linear algebra, calculus, probability, statistics
3. **Data Structures & Algorithms** - Arrays, trees, graphs, sorting, DP
4. **Object-Oriented Programming** - Classes, inheritance, design patterns
5. **Data Science Foundations** - NumPy, Pandas, SQL, visualization
6. **Machine Learning** - Scikit-learn, supervised/unsupervised learning
7. **Deep Learning & AI** - Neural networks, CNNs, RNNs, Transformers
8. **LLMs & Generative AI** - Prompt engineering, RAG, agents, fine-tuning, MCP
9. **Projects & Career** - Real-world projects and interview prep

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- A Groq API key (free tier available)

### 1. Clone and Install

```bash
# Clone the repository
git clone https://github.com/yourusername/pyai-mentor-pro.git
cd pyai-mentor-pro

# Install dependencies
npm install
```

### 2. Get Your API Key

#### Groq API (Recommended - Fast & Free)

1. Go to [console.groq.com](https://console.groq.com)
2. Sign up or log in
3. Navigate to **API Keys** section
4. Click **Create API Key**
5. Copy your key (starts with `gsk_`)

You can also add a second Groq key as an optional backup. It is used when a request
with the main key fails. Groq rate limits apply per organization, so a backup key only
helps with rate limits if it belongs to a different organization.

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and configure your API key in Settings.

In Settings, paste the complete key and select **Test**, then **Save API Keys**.
To replace a saved key, paste the new one into the empty field; leaving the field
empty tests the saved key. Keys are stored in this browser's local storage, so use
a trusted device and do not share your key.

## 🔎 How answers from your notes work (RAG)

1. **Extract** - text is read in the browser from PDF, `.pptx`, image, text and Markdown files. Scanned pages and pictures go through OCR (Tesseract, English).
2. **Chunk** - each page or slide is split into overlapping passages of up to 110 words.
3. **Embed** - all-MiniLM-L6-v2 (8-bit, served from `public/models`) turns passages into vectors with ONNX Runtime Web.
4. **Store** - passages and vectors are kept in IndexedDB, in this browser only.
5. **Retrieve** - a question is matched by meaning (cosine similarity) and by keywords (BM25), and the two rankings are merged.
6. **Generate** - the top 5 passages go to Groq with the question. Answers cite their sources, and unrelated questions are refused.

Run `npm run eval:rag` to measure how often search finds the right passage. On the small
built-in set of 18 held-out questions over 30 passages, the right passage is first for 15
and in the top 5 for 17.

## 🌐 Deploy to Vercel

### Option 1: One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/pyai-mentor-pro)

### Option 2: Manual Deploy

1. **Push to GitHub**

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/pyai-mentor-pro.git
git push -u origin main
```

2. **Connect to Vercel**

- Go to [vercel.com](https://vercel.com) and sign in
- Click **Add New → Project**
- Import your GitHub repository
- Click **Deploy**

3. **Set Environment Variables (Optional)**

In Vercel dashboard → Project → Settings → Environment Variables:

| Variable | Value | Description |
|----------|-------|-------------|
| `GROQ_API_KEY` | `gsk_...` | Server-side Groq key (optional) |

> **Note:** API keys can be configured per-user in the Settings page. Server-side keys are optional and used as defaults.

## 📁 Project Structure

```
pyai-mentor-pro/
├── api/                    # Vercel serverless functions
│   └── groq.js            # Groq API proxy
├── src/
│   ├── components/        # Shared components
│   │   ├── ResourcesPanel.jsx  # Links, videos and practice for a topic
│   │   ├── TopicResources.jsx
│   │   └── Layout.jsx     # App layout with sidebar
│   ├── data/
│   │   ├── curriculum.js  # Learning curriculum data
│   │   └── resources.js   # Curated learning links
│   ├── modules/           # Feature modules
│   │   ├── Dashboard.jsx
│   │   ├── LearningPath.jsx
│   │   ├── ConceptLibrary.jsx
│   │   ├── DSAProblemBank.jsx
│   │   ├── MLModelExplorer.jsx
│   │   ├── MyNotes.jsx
│   │   ├── AITutor.jsx
│   │   ├── PracticeQuestions.jsx
│   │   ├── Flashcards.jsx
│   │   ├── InterviewPrep.jsx
│   │   ├── CaseStudies.jsx
│   │   ├── CheatSheets.jsx
│   │   ├── CodePlayground.jsx
│   │   └── Settings.jsx
│   ├── rag/               # Text extraction, embeddings and search for My Notes
│   ├── utils/
│   │   └── ai.js          # AI API utilities
│   ├── App.jsx            # Main app component
│   ├── index.css          # Global styles
│   └── main.jsx           # Entry point
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
└── vercel.json            # Vercel configuration
```

## 🎨 Customization

### Theme

The app supports light/dark mode. Toggle in Settings or set system preference.

### Learning Level

Choose from:
- **Beginner** - New to programming
- **Intermediate** - Familiar with basics
- **Advanced** - Experienced developer

AI-generated content adjusts based on your level.

## 🔧 Tech Stack

- **Frontend**: React 18, React Router 6
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS 3
- **Charts**: Recharts
- **Icons**: Lucide React
- **AI Providers**: Groq (GPT-OSS 120B)
- **Deployment**: Vercel (serverless functions)
- **Search**: ONNX Runtime Web with all-MiniLM-L6-v2, PDF.js, Tesseract.js
- **Storage**: localStorage and IndexedDB (no database required)

## 📊 Data Storage

All data is stored locally in your browser:

| Key | Description |
|-----|-------------|
| `pyai_settings` | API keys, preferences, theme |
| `pyai_progress` | Completed topics, XP, streak |
| `pyai_content_*` | Cached AI-generated content |
| `pyai_tutor_messages` | AI tutor conversation history |
| `pyai_flashcards_*` | Flashcard decks with SM-2 data |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - feel free to use this project for learning and personal use.

## 🙏 Acknowledgments

- [Groq](https://groq.com) for fast AI inference
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Lucide](https://lucide.dev) for beautiful icons

---

**Start your Python & AI journey today! 🚀**

Questions? Open an issue or reach out on social media.
