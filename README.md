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
- **🧮 DSA Problem Bank** - Data structures & algorithms practice across 10 categories
- **🤖 ML Model Explorer** - 25+ ML models with interactive explanations
- **🎓 AI Tutor** - Chat with an AI tutor for personalized help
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

#### DeepSeek API (Optional Fallback)

1. Go to [platform.deepseek.com](https://platform.deepseek.com)
2. Sign up or log in
3. Navigate to **API Keys**
4. Create a new key (starts with `sk-`)

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and configure your API key in Settings.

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
| `DEEPSEEK_API_KEY` | `sk-...` | Server-side DeepSeek key (optional) |

> **Note:** API keys can be configured per-user in the Settings page. Server-side keys are optional and used as defaults.

## 📁 Project Structure

```
pyai-mentor-pro/
├── api/                    # Vercel serverless functions
│   ├── groq.js            # Groq API proxy
│   └── deepseek.js        # DeepSeek API proxy
├── src/
│   ├── components/        # Shared components
│   │   └── Layout.jsx     # App layout with sidebar
│   ├── data/
│   │   └── curriculum.js  # Learning curriculum data
│   ├── modules/           # Feature modules
│   │   ├── Dashboard.jsx
│   │   ├── LearningPath.jsx
│   │   ├── ConceptLibrary.jsx
│   │   ├── DSAProblemBank.jsx
│   │   ├── MLModelExplorer.jsx
│   │   ├── AITutor.jsx
│   │   ├── PracticeQuestions.jsx
│   │   ├── Flashcards.jsx
│   │   ├── InterviewPrep.jsx
│   │   ├── CaseStudies.jsx
│   │   ├── CheatSheets.jsx
│   │   ├── CodePlayground.jsx
│   │   └── Settings.jsx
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
- **AI Providers**: Groq (Llama 3.3 70B), DeepSeek
- **Deployment**: Vercel (serverless functions)
- **Storage**: localStorage (no database required)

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
- [DeepSeek](https://deepseek.com) for powerful language models
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Lucide](https://lucide.dev) for beautiful icons

---

**Start your Python & AI journey today! 🚀**

Questions? Open an issue or reach out on social media.
