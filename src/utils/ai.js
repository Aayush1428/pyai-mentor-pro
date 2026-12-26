// AI Utility Functions for PyAI Mentor Pro

const GROQ_ENDPOINT = '/api/groq';
const GROQ_MODEL = 'openai/gpt-oss-120b';
// The model's hidden reasoning counts toward the completion limit, so leave room for it
const REASONING_TOKENS = 1024;

// System prompt suffix for enforcing proper responses
const SYSTEM_PROMPT_SUFFIX = `

IMPORTANT RESPONSE GUIDELINES:
1. Use technically precise terminology appropriate for programming, AI, ML, and data science.
2. Only provide correct, runnable Python code examples. Never provide code that has syntax errors.
3. When explaining mathematical concepts (gradient descent, backpropagation, attention mechanisms, etc.), ensure all formulas and derivations are mathematically correct.
4. CRITICAL: Respond ONLY with valid JSON. No markdown code fences, no additional text before or after the JSON.
5. Ensure all JSON strings are properly escaped.`;

// Load settings from localStorage
const getSettings = () => {
  try {
    const saved = localStorage.getItem('pyai_settings');
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

// Parse JSON response robustly
const parseJSONResponse = (text) => {
  if (!text || typeof text !== 'string') {
    throw new Error('Empty or invalid response');
  }

  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch {
    // Continue to fallback methods
  }

  // Remove markdown code fences
  let cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '');
  
  try {
    return JSON.parse(cleaned);
  } catch {
    // Continue to brace extraction
  }

  // Extract JSON using brace matching
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    try {
      return JSON.parse(cleaned.substring(firstBrace, lastBrace + 1));
    } catch {
      // Continue to array extraction
    }
  }

  // Try array extraction
  const firstBracket = cleaned.indexOf('[');
  const lastBracket = cleaned.lastIndexOf(']');
  
  if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
    try {
      return JSON.parse(cleaned.substring(firstBracket, lastBracket + 1));
    } catch {
      // Final fallback
    }
  }

  throw new Error('Failed to parse JSON response');
};

const RAW_PROMPT_SUFFIX = `

Provide helpful, accurate, and detailed responses. Format code examples properly with markdown code blocks.`;

// Main key first, then the optional backup key
const getGroqKeys = () => {
  const { groqKey, groqBackupKey } = getSettings();
  return [...new Set([groqKey, groqBackupKey].filter(Boolean))];
};

const getErrorMessage = async (response) => {
  const error = await response.json().catch(() => ({}));
  const message = typeof error.error === 'string' ? error.error : error.error?.message || error.message;
  return message ? `${message} (HTTP ${response.status})` : `Groq request failed (HTTP ${response.status})`;
};

// Call Groq API
const callGroq = async (body, apiKey) => {
  const response = await fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      reasoning_effort: 'low',
      include_reasoning: false,
      ...body,
    }),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
};

// Try each configured key in order until one returns a usable response
const callWithFallback = async (systemPrompt, userMessage, maxTokens, parse) => {
  const keys = getGroqKeys();
  if (keys.length === 0) {
    throw new Error('NO_API_KEY');
  }

  const body = {
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    max_completion_tokens: maxTokens + REASONING_TOKENS,
    temperature: 0.7,
  };

  let lastError;
  for (const key of keys) {
    try {
      return parse(await callGroq(body, key));
    } catch (error) {
      lastError = error;
      console.warn('Groq API failed:', error.message);
    }
  }
  throw lastError;
};

// Main AI call function, returns parsed JSON
export const callAI = (systemPrompt, userMessage, maxTokens = 2048) =>
  callWithFallback(systemPrompt + SYSTEM_PROMPT_SUFFIX, userMessage, maxTokens, parseJSONResponse);

// Call AI without JSON parsing (for chat responses)
export const callAIRaw = (systemPrompt, userMessage, maxTokens = 2048) =>
  callWithFallback(systemPrompt + RAW_PROMPT_SUFFIX, userMessage, maxTokens, (text) => text);

// Get cached content or generate new
export const getCachedContent = async (cacheKey, systemPrompt, userMessage, maxTokens = 2048) => {
  const fullCacheKey = `pyai_content_${cacheKey}`;
  
  // Check cache first
  try {
    const cached = localStorage.getItem(fullCacheKey);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch {
    // Cache miss or invalid, continue to generate
  }

  // Generate new content
  const content = await callAI(systemPrompt, userMessage, maxTokens);
  
  // Cache the result
  try {
    localStorage.setItem(fullCacheKey, JSON.stringify(content));
  } catch (e) {
    // localStorage might be full, clear old content cache
    console.warn('Cache storage failed, clearing old cache:', e.message);
    clearOldCache();
    try {
      localStorage.setItem(fullCacheKey, JSON.stringify(content));
    } catch {
      // Still failed, just proceed without caching
    }
  }

  return content;
};

// Clear specific cached content
export const clearCachedContent = (cacheKey) => {
  const fullCacheKey = `pyai_content_${cacheKey}`;
  localStorage.removeItem(fullCacheKey);
};

// Clear all cached content
export const clearAllCachedContent = () => {
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('pyai_content_')) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(key => localStorage.removeItem(key));
  return keysToRemove.length;
};

// Clear oldest cache entries
const clearOldCache = () => {
  const cacheKeys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('pyai_content_')) {
      cacheKeys.push(key);
    }
  }
  // Remove first half of cached items (oldest assumed)
  const toRemove = cacheKeys.slice(0, Math.ceil(cacheKeys.length / 2));
  toRemove.forEach(key => localStorage.removeItem(key));
};

// Test Groq connection
export const testGroqConnection = async (apiKey) => {
  try {
    const message = await callGroq({
      messages: [
        { role: 'user', content: 'Say "Connection successful" in exactly those words.' },
      ],
      max_completion_tokens: 200,
    }, apiKey);
    return { success: true, message };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Check if API keys are configured
export const hasAPIKeys = () => getGroqKeys().length > 0;

// Get configured provider name
export const getConfiguredProvider = () => {
  const count = getGroqKeys().length;
  if (count === 0) return 'Not configured';
  return count > 1 ? 'Groq (with backup key)' : 'Groq';
};
