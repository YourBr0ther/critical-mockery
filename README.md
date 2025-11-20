# ⚔️ Critical Mockery ⚔️

**The Vicious Mockery Insult Analyzer for D&D 5e**

Critical Mockery is a D&D-themed web application that lets you record insults, analyzes their effectiveness using AI, and provides a damage modifier for the Vicious Mockery spell in Dungeons & Dragons 5th Edition.

## 🎲 Features

- **Audio Recording**: Record insults up to 2 minutes in length directly from your browser
- **AI-Powered Scoring**: Uses LLM to analyze insults across four categories:
  - Creativity and originality
  - Wit and cleverness
  - D&D flavor and appropriateness
  - Overall delivery and impact
- **Damage Modifier Calculation**: Automatically calculates damage rolls based on insult quality:
  - Score 1-3: `1d4` (Basic)
  - Score 4-6: `1d4+1` (Competent)
  - Score 7-8: `1d4+2` (Masterful)
  - Score 9-10: `1d6+2` (Critical Mockery!)
- **Bardic Commentary**: Get witty feedback from a virtual bard
- **D&D-Themed UI**: Immersive fantasy interface with parchment textures and gold accents
- **Flexible AI Backend**: Works with OpenAI, NanoGPT, local models (Ollama, LM Studio), OpenRouter, and more

> **💡 New to this?** If you want to use uncensored models for NSFW content, check out [NANOGPT_SETUP.md](NANOGPT_SETUP.md) for a complete guide to setting up with NanoGPT (632+ models, pay-as-you-go, no content restrictions).

## 🏗️ Architecture

### Tech Stack

**Frontend:**
- React with TypeScript
- Vite for build tooling
- Web Audio API for recording
- Axios for API calls

**Backend:**
- Node.js with Express
- TypeScript
- OpenAI-compatible API integration
- Whisper for speech-to-text transcription
- Multer for file uploads

**Deployment:**
- Docker & Docker Compose
- Nginx for frontend serving

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (for local development)
- Docker & Docker Compose (for containerized deployment)
- An API key for your chosen LLM provider

### Option 1: Docker Deployment (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd insult_reviewer
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set your API credentials.

   **For NanoGPT (recommended for NSFW content):**
   ```env
   OPENAI_API_KEY=your_nanogpt_api_key
   OPENAI_BASE_URL=https://nano-gpt.com/api/v1
   LLM_MODEL=llama-3.1-70b-versatile
   WHISPER_MODEL=Whisper-Large-V3
   ```

   **For OpenAI:**
   ```env
   OPENAI_API_KEY=your_openai_api_key
   OPENAI_BASE_URL=https://api.openai.com/v1
   LLM_MODEL=gpt-3.5-turbo
   ```

3. **Start the application**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - Frontend: http://localhost
   - Backend API: http://localhost:3001

### Option 2: Local Development

#### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your API keys

4. **Start development server**
   ```bash
   npm run dev
   ```
   Backend runs on http://localhost:3001

#### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Set `VITE_API_URL=http://localhost:3001/api`

4. **Start development server**
   ```bash
   npm run dev
   ```
   Frontend runs on http://localhost:5173

## 🔧 Configuration

### Using Different AI Providers

#### OpenAI (Default)
```env
OPENAI_API_KEY=sk-...
OPENAI_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-3.5-turbo
```

#### NanoGPT (Recommended for NSFW content)
NanoGPT provides access to 632+ models including uncensored models suitable for adult content.

```env
OPENAI_API_KEY=your_nanogpt_api_key
OPENAI_BASE_URL=https://nano-gpt.com/api/v1
LLM_MODEL=llama-3.1-70b-versatile
```

**Popular NanoGPT models:**
- `chatgpt-4o-latest` - Latest ChatGPT model
- `claude-3-5-sonnet-20241022` - Claude 3.5 Sonnet
- `llama-3.1-70b-versatile` - Meta's Llama 3.1 70B (great for uncensored content)
- `deepseek-chat` - DeepSeek Chat model

Visit https://nano-gpt.com/models for the full model list and pricing.

#### Ollama (Local)
```env
OPENAI_API_KEY=ollama
OPENAI_BASE_URL=http://localhost:11434/v1
LLM_MODEL=llama2
```

**Note:** When using Docker, replace `localhost` with `host.docker.internal`:
```env
OPENAI_BASE_URL=http://host.docker.internal:11434/v1
```

#### LM Studio (Local)
```env
OPENAI_API_KEY=lm-studio
OPENAI_BASE_URL=http://localhost:1234/v1
LLM_MODEL=your-model-name
```

#### OpenRouter
```env
OPENAI_API_KEY=sk-or-...
OPENAI_BASE_URL=https://openrouter.ai/api/v1
LLM_MODEL=anthropic/claude-2
```

### Whisper Configuration

By default, audio transcription uses the same API endpoint as your LLM. However, you can configure it separately:

#### Using NanoGPT for Both LLM and Transcription
```env
OPENAI_API_KEY=your_nanogpt_api_key
OPENAI_BASE_URL=https://nano-gpt.com/api/v1
LLM_MODEL=llama-3.1-70b-versatile
WHISPER_MODEL=Whisper-Large-V3
# Or use: Wizper, Elevenlabs-STT
```

#### Using Different Services for LLM vs Transcription
```env
# LLM configuration (e.g., NanoGPT)
OPENAI_API_KEY=your_nanogpt_key
OPENAI_BASE_URL=https://nano-gpt.com/api/v1
LLM_MODEL=llama-3.1-70b-versatile

# Whisper configuration (e.g., OpenAI)
WHISPER_API_KEY=your_openai_key
WHISPER_BASE_URL=https://api.openai.com/v1
WHISPER_MODEL=whisper-1
```

**Note:** NanoGPT's audio endpoint may use a different format than OpenAI's. If you encounter transcription errors with NanoGPT, use OpenAI or a local Whisper instance for transcription while keeping NanoGPT for the LLM scoring.

## 📖 API Documentation

### Endpoints

#### `POST /api/score-insult`
Upload an audio file to be transcribed and scored.

**Request:**
- Content-Type: `multipart/form-data`
- Body: `audio` field with audio file (webm, mp3, wav, or ogg)

**Response:**
```json
{
  "success": true,
  "transcription": "Your insult text...",
  "score": 8,
  "damageModifier": "1d4+2",
  "commentary": "Bardic commentary on your insult...",
  "breakdown": {
    "creativity": 8,
    "wit": 9,
    "dndFlavor": 7,
    "delivery": 8
  }
}
```

#### `POST /api/score-text`
Score a text insult without audio recording.

**Request:**
```json
{
  "text": "Your insult here..."
}
```

**Response:** Same as above

#### `GET /health`
Health check endpoint.

## 🎮 Usage

1. Visit the application in your web browser
2. Click "Begin Your Mockery" to start recording
3. Speak your insult (up to 2 minutes)
4. Click "Stop & Submit" when finished
5. Wait while the bardic council judges your mockery
6. View your score, damage modifier, and commentary
7. Click "Cast Another Mockery" to try again

## 🐛 Troubleshooting

### Microphone Access Issues
- Ensure you've granted microphone permissions in your browser
- Check that your microphone is properly connected
- Try using HTTPS (required for microphone access in production)

### API Connection Errors
- Verify your API keys are correct
- Check that the backend is running and accessible
- Ensure CORS is properly configured

### Docker Network Issues
- Use `host.docker.internal` instead of `localhost` when connecting to host services from containers
- Make sure required ports (80, 3001) are not in use

### Model Compatibility
- Ensure your chosen model supports the OpenAI chat completion format
- Some models may produce different JSON formats - adjust parsing in `llmService.ts` if needed

## 🛠️ Development

### Project Structure

```
insult_reviewer/
├── backend/
│   ├── src/
│   │   ├── index.ts              # Express server entry point
│   │   ├── routes/
│   │   │   └── scoreInsult.ts    # API routes
│   │   └── services/
│   │       ├── llmService.ts     # LLM scoring logic
│   │       └── whisperService.ts # Audio transcription
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx               # Main application component
│   │   ├── components/
│   │   │   ├── AudioRecorder.tsx # Recording interface
│   │   │   └── ResultsDisplay.tsx# Score display
│   │   └── index.css             # Global styles
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── README.md
```

### Building for Production

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
# Serve the dist/ directory with your web server
```

**Docker:**
```bash
docker-compose build
docker-compose up -d
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## 📜 License

This project is open source and available under the MIT License.

## 🎭 Credits

Created with bardic inspiration and a love for D&D 5e.

May your insults be as sharp as your blade! 🗡️

---

**Note:** This application requires API keys for AI services. Ensure you comply with your AI provider's terms of service and usage policies.
