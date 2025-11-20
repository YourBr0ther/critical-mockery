# NanoGPT Setup Guide for Critical Mockery

This guide shows you how to set up Critical Mockery with NanoGPT, which provides access to 632+ AI models including uncensored models perfect for handling NSFW insults.

## Why NanoGPT?

- **Uncensored Models**: Access to models like Llama 3.1 70B that won't refuse NSFW content
- **632+ Models**: Choose from hundreds of models including GPT-4, Claude, Llama, and more
- **Pay-as-you-go**: No monthly fees, only pay for what you use
- **OpenAI Compatible**: Works seamlessly with our existing codebase

## Step 1: Get Your NanoGPT API Key

1. Visit [https://nano-gpt.com](https://nano-gpt.com)
2. Create an account
3. Navigate to your dashboard
4. Generate a new API key (you can create up to 10 keys)
5. Copy your API key - you'll need it in a moment

## Step 2: Choose Your Models

Visit [https://nano-gpt.com/models](https://nano-gpt.com/models) to browse available models.

### Recommended Models for Insult Scoring

**For uncensored content:**
- `llama-3.1-70b-versatile` - Meta's Llama 3.1 70B, great for uncensored content
- `deepseek-chat` - DeepSeek's chat model, very capable

**For highest quality:**
- `chatgpt-4o-latest` - Latest ChatGPT model
- `claude-3-5-sonnet-20241022` - Claude 3.5 Sonnet (excellent at creative writing)

### Recommended Models for Transcription

- `Whisper-Large-V3` - OpenAI's Whisper model ($0.010/minute)
- `Wizper` - Fast alternative ($0.010/minute)
- `Elevenlabs-STT` - Premium option with speaker ID ($0.030/minute)

## Step 3: Configure Critical Mockery

1. **Create your environment file**
   ```bash
   cp .env.example .env
   ```

2. **Edit the `.env` file with your NanoGPT credentials**

   **Option A: Use NanoGPT for everything (simplest)**
   ```env
   OPENAI_API_KEY=your_nanogpt_api_key_here
   OPENAI_BASE_URL=https://nano-gpt.com/api/v1
   LLM_MODEL=llama-3.1-70b-versatile
   WHISPER_MODEL=Whisper-Large-V3
   ```

   **Option B: Use NanoGPT for LLM, OpenAI for Whisper (most reliable)**
   ```env
   # NanoGPT for insult scoring
   OPENAI_API_KEY=your_nanogpt_api_key
   OPENAI_BASE_URL=https://nano-gpt.com/api/v1
   LLM_MODEL=llama-3.1-70b-versatile

   # OpenAI for transcription (more reliable)
   WHISPER_API_KEY=your_openai_api_key
   WHISPER_BASE_URL=https://api.openai.com/v1
   WHISPER_MODEL=whisper-1
   ```

## Step 4: Launch the Application

**Using Docker (recommended):**
```bash
docker-compose up -d
```

**For development:**
```bash
# Terminal 1 - Backend
cd backend
npm install
npm run dev

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

## Step 5: Test It Out

1. Open your browser to http://localhost (Docker) or http://localhost:5173 (dev mode)
2. Click "Begin Your Mockery"
3. Record a test insult
4. Watch the magic happen!

## Troubleshooting

### Transcription Errors

If you get errors during audio transcription with NanoGPT:

1. **Check the model name**: Make sure you're using the exact model name from NanoGPT's docs
   - ✅ Correct: `Whisper-Large-V3`
   - ❌ Wrong: `whisper-large-v3`

2. **Try a different transcription service**: NanoGPT's audio endpoint may have slight differences from OpenAI's. Switch to OpenAI for Whisper:
   ```env
   WHISPER_API_KEY=your_openai_key
   WHISPER_BASE_URL=https://api.openai.com/v1
   WHISPER_MODEL=whisper-1
   ```

3. **Check your API key**: Make sure your NanoGPT API key is valid and has sufficient credits

### LLM Scoring Issues

If the insult scoring seems off or fails:

1. **Try a different model**: Some models are better at following JSON formatting instructions
   - Best for JSON: `chatgpt-4o-latest`, `claude-3-5-sonnet-20241022`
   - Good for uncensored: `llama-3.1-70b-versatile`, `deepseek-chat`

2. **Check the logs**:
   ```bash
   docker-compose logs backend
   ```
   Look for any error messages

3. **Verify your API key and credits**: Make sure your NanoGPT account has credits

## Cost Estimates

Using NanoGPT with recommended settings:

- **Transcription**: ~$0.01 per minute of audio (Whisper-Large-V3)
- **Scoring**: ~$0.001-0.01 per insult depending on model
- **Typical insult (1 min audio)**: ~$0.02 total

Compare this to OpenAI:
- **OpenAI Whisper**: ~$0.006 per minute
- **OpenAI GPT-3.5**: ~$0.002 per insult
- **OpenAI GPT-4**: ~$0.03 per insult

## Advanced Configuration

### Using Multiple Models

You can easily switch between models by changing the `LLM_MODEL` environment variable:

```bash
# Try Claude for more creative commentary
LLM_MODEL=claude-3-5-sonnet-20241022

# Try Llama for uncensored content
LLM_MODEL=llama-3.1-70b-versatile

# Try GPT-4 for highest quality
LLM_MODEL=chatgpt-4o-latest
```

Restart your application after changing models:
```bash
docker-compose restart backend
```

### Checking Available Models

You can query NanoGPT's API to see all available models:

```bash
curl -H "Authorization: Bearer YOUR_API_KEY" \
  https://nano-gpt.com/api/v1/models
```

## Support

- **NanoGPT Documentation**: https://docs.nano-gpt.com
- **NanoGPT Models List**: https://nano-gpt.com/models
- **Critical Mockery Issues**: See main README.md

## Pro Tips

1. **Start with free tier**: Test with cheaper models like `llama-3.1-70b-versatile` before using premium models
2. **Monitor costs**: Check your NanoGPT dashboard regularly to track usage
3. **Mix and match**: Use NanoGPT for scoring (uncensored) and OpenAI for transcription (reliable)
4. **Experiment**: Different models have different personalities - try a few to find your favorite bard!

---

Now go forth and let the bardic council judge some vicious mockery! 🎲⚔️
