# NexAI - Next-Gen AI Assistant & Chat Interface

NexAI is a fast, responsive, full-stack AI chat application built with React, TypeScript, Express, and Tailwind CSS, powered by Google's Gemini 2.5 AI model and Firebase Firestore for optional real-time cloud data sync.

![NexAI App Interface](https://raw.githubusercontent.com/placeholder/nexai-preview.png)

## ✨ Key Features

- 💬 **Gemini 2.5 Powered AI Chat**: Intelligent, natural conversational experience with streaming responses and rich Markdown rendering.
- 🎨 **Sleek ChatGPT-Inspired UI**: Minimalist design featuring a collapsed side navigation rail that expands into a full drawer on click.
- 🌓 **Dark & Light Mode**: Seamless dark and light themes with automatic system preference detection and smooth transitions.
- 🗄️ **Firebase Firestore Cloud Sync**: Cloud data persistence for chat history, settings, and custom templates across devices.
- 🖼️ **Multimodal Capabilities**: Support for prompt image generation, image uploads, and visual content creation.
- ⚡ **Full-Stack Architecture**: Secure Node.js/Express proxy backend preventing API key leaks to client browsers.
- 🔍 **Interactive Chat Search & History**: Quickly filter and search through past conversation logs in a modal overlay.
- 📱 **Mobile & Desktop Responsive**: Tailored fluid layout optimized for both desktop viewports and touchscreens.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Framer Motion
- **Backend**: Express.js, TypeScript, `@google/genai` SDK
- **Database / Auth**: Firebase Firestore & Firebase Auth
- **Build Tooling**: ESBuild, TSX, Vite

---

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/nexai-app.git
cd nexai-app
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory and populate your credentials:

```env
GEMINI_API_KEY=your_gemini_api_key_here
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Run Development Server
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:3000`.

### 5. Production Build
```bash
npm run build
npm start
```

---

## 📁 Project Structure

```
├── src/
│   ├── components/      # Modular UI components (ChatHeader, Sidebar, ChatInput, etc.)
│   ├── data/            # Static templates and preset prompts
│   ├── lib/             # Firebase configuration and helper utilities
│   ├── App.tsx          # Main application container
│   ├── main.tsx         # React entrypoint
│   └── types.ts         # Global TypeScript interface definitions
├── server.ts            # Express server & Gemini API backend proxy
├── firestore.rules      # Firebase Security Rules
├── firebase-blueprint.json # Firestore Schema & Index declaration
├── metadata.json        # AI Studio platform configuration
├── package.json         # Dependencies and build scripts
└── vite.config.ts       # Vite configuration
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
