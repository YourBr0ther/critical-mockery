# Testing Your Critical Mockery Setup

This guide helps you verify that your Critical Mockery installation is working correctly with NanoGPT or any other provider.

## Quick Connection Test

### 1. Verify Backend Connectivity

Once your backend is running, test the health endpoint:

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "Critical Mockery API is running"
}
```

### 2. Test Text Scoring (No Audio)

Test the LLM scoring without needing to record audio:

```bash
curl -X POST http://localhost:3001/api/score-text \
  -H "Content-Type: application/json" \
  -d '{"text": "You fight like a dairy farmer!"}'
```

Expected response (values will vary):
```json
{
  "success": true,
  "transcription": "You fight like a dairy farmer!",
  "score": 7,
  "damageModifier": "1d4+2",
  "commentary": "Ah, a classic insult! Simple yet effective...",
  "breakdown": {
    "creativity": 6,
    "wit": 8,
    "dndFlavor": 7,
    "delivery": 7
  }
}
```

### 3. Common Issues and Solutions

#### ❌ Error: "Failed to score insult"

**Possible causes:**
- Invalid API key
- Incorrect base URL
- Model name doesn't exist
- Insufficient credits

**Solutions:**
1. Check your `.env` file
2. Verify API key at your provider's dashboard
3. Check model name spelling (case-sensitive!)
4. Review backend logs: `docker-compose logs backend`

#### ❌ Error: "Failed to transcribe audio"

**Possible causes:**
- Whisper endpoint not compatible
- Wrong model name
- Audio format not supported

**Solutions:**
1. Try using OpenAI for Whisper:
   ```env
   WHISPER_API_KEY=your_openai_key
   WHISPER_BASE_URL=https://api.openai.com/v1
   WHISPER_MODEL=whisper-1
   ```
2. Check Whisper model name is exact (case-sensitive)
3. Verify audio file format in browser console

#### ❌ Score is always 5 with generic commentary

This means the LLM isn't returning proper JSON. The backend is using the fallback response.

**Solutions:**
1. Try a different model (some models are better at following JSON instructions):
   - ✅ Good: `chatgpt-4o-latest`, `claude-3-5-sonnet-20241022`
   - ⚠️ Variable: `llama-3.1-70b-versatile` (usually works)
2. Check backend logs for JSON parsing errors
3. Increase temperature if responses are too rigid

## Model-Specific Testing

### NanoGPT Models

```bash
# Test with Llama 3.1 70B (uncensored)
LLM_MODEL=llama-3.1-70b-versatile docker-compose restart backend

# Test with Claude 3.5 (highest quality)
LLM_MODEL=claude-3-5-sonnet-20241022 docker-compose restart backend

# Test with GPT-4
LLM_MODEL=chatgpt-4o-latest docker-compose restart backend
```

### Testing Transcription Models

```bash
# NanoGPT Whisper
WHISPER_MODEL=Whisper-Large-V3 docker-compose restart backend

# NanoGPT Wizper (faster)
WHISPER_MODEL=Wizper docker-compose restart backend

# OpenAI Whisper (most reliable)
WHISPER_API_KEY=sk-... \
WHISPER_BASE_URL=https://api.openai.com/v1 \
WHISPER_MODEL=whisper-1 \
docker-compose restart backend
```

## Debugging Tips

### View Backend Logs

```bash
# Follow logs in real-time
docker-compose logs -f backend

# View last 50 lines
docker-compose logs --tail=50 backend
```

### View Frontend Logs

Open browser developer console (F12) and check:
- Network tab for API calls
- Console tab for JavaScript errors

### Check Environment Variables

```bash
# Inside the backend container
docker-compose exec backend env | grep -E "(OPENAI|WHISPER|LLM)"
```

### Test API Key Manually

```bash
# Test NanoGPT API key
curl -X POST https://nano-gpt.com/api/v1/chat/completions \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama-3.1-70b-versatile",
    "messages": [{"role": "user", "content": "Say hello"}]
  }'
```

### Reset Everything

```bash
# Stop and remove containers
docker-compose down

# Remove volumes (caution: removes uploaded files)
docker-compose down -v

# Rebuild and restart
docker-compose up --build -d
```

## Performance Testing

### Load Test (Optional)

Test how many insults per second your setup can handle:

```bash
# Install hey (HTTP load testing tool)
# Then run:
hey -n 100 -c 10 \
  -m POST \
  -H "Content-Type: application/json" \
  -d '{"text":"Test insult"}' \
  http://localhost:3001/api/score-text
```

## Expected Costs

### Per Insult (Approximate)

Using NanoGPT with recommended settings:
- **1 minute audio**: ~$0.02 total
  - Transcription (Whisper-Large-V3): ~$0.01
  - Scoring (llama-3.1-70b): ~$0.01

Using OpenAI:
- **1 minute audio**: ~$0.008 total
  - Transcription (whisper-1): ~$0.006
  - Scoring (gpt-3.5-turbo): ~$0.002

## Success Checklist

- [ ] Backend health check returns "ok"
- [ ] Text scoring returns valid JSON with score 1-10
- [ ] Frontend loads without errors
- [ ] Can record audio in browser
- [ ] Audio transcription works
- [ ] Insult receives a score and commentary
- [ ] Damage modifier is calculated
- [ ] "Cast Another Mockery" button works

If all items are checked, you're ready to judge some vicious mockery! 🎲⚔️

## Getting Help

If you're still having issues:

1. Check `docker-compose logs backend` for errors
2. Verify your API keys are valid
3. Test with the simplest configuration first (OpenAI)
4. Try the text endpoint before testing audio
5. Ensure you have sufficient credits with your provider

For NanoGPT-specific issues, check:
- https://docs.nano-gpt.com
- Your NanoGPT dashboard for API status
- Model availability at https://nano-gpt.com/models
