# 🔧 Rate Limit Fix Guide

## Current Issue
Your Google Gemini API quota is set to **0 requests per minute**, which means you can't make any API calls.

## Quick Fixes

### Option 1: Switch to `gemini-pro` Model (Recommended)
The `gemini-pro` model typically has better quota limits than `gemini-2.0-flash`.

1. Open `ai-services/.env` file
2. Change the model:
   ```env
   GEMINI_MODEL=gemini-pro
   ```
3. Restart the AI services:
   ```bash
   cd ai-services
   npm run dev
   ```

### Option 2: Request Higher Quota in Google Cloud Console
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** > **Quotas**
3. Search for "Generative Language API"
4. Find "GenerateContent requests per minute per project per region"
5. Click **Edit Quotas** and request an increase
6. Wait for approval (usually 24-48 hours)

### Option 3: Wait for Rate Limit Reset
Rate limits reset every minute. If you've hit the limit:
- Wait 60 seconds before trying again
- The system now automatically waits 60 seconds after detecting rate limits

## What the System Does Now

✅ **Automatic Rate Limit Handling:**
- Detects rate limit errors (429)
- Automatically retries with exponential backoff (5s, 10s, 20s delays)
- Tracks when rate limits occur and waits 60 seconds before next attempt
- Falls back to placeholder questions if all retries fail

✅ **Better Error Messages:**
- Clear warnings about rate limits
- Suggestions for fixing the issue
- Fallback questions are generated with subquestions format

## Model Recommendations

| Model | Pros | Cons |
|-------|------|------|
| `gemini-pro` | Better quotas, stable | Slightly slower |
| `gemini-2.0-flash` | Faster, newer features | Stricter quotas |

**Recommendation:** Start with `gemini-pro` for better quota limits.

## Testing

After making changes, test the API:
```bash
# In ai-services directory
npm run dev
```

Try generating a question paper. The system will:
1. Wait if rate limit was recently hit
2. Retry automatically if rate limited
3. Use fallback questions if API is unavailable

## Still Having Issues?

1. **Check your API key**: Make sure it's valid and active
2. **Check quota settings**: Verify in Google Cloud Console
3. **Try a different model**: Switch between `gemini-pro` and `gemini-2.0-flash`
4. **Wait longer**: Some quotas reset hourly or daily

---

**Note:** The system now handles rate limits gracefully and will automatically retry with proper delays.

