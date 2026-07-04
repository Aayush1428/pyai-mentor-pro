// AI Utility Functions for PyAI Mentor Pro

const GROQ_ENDPOINT = '/api/groq';
const DEEPSEEK_ENDPOINT = '/api/deepseek';
const GROQ_MODEL = 'llama-3.3-70b-versatile';
const DEEPSEEK_MODEL = 'deepseek-chat';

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

// Call Groq API
const callGroq = async (systemPrompt, userMessage, maxTokens, apiKey) => {
  const response = await fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        { role: 'system', content: systemPrompt + SYSTEM_PROMPT_SUFFIX },
        { role: 'user', content: userMessage },
      ],
      max_tokens: maxTokens,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `Groq API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
};

// Call DeepSeek API
const callDeepseek = async (systemPrompt, userMessage, maxTokens, apiKey) => {
  const response = await fetch(DEEPSEEK_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: DEEPSEEK_MODEL,
      messages: [
        { role: 'system', content: systemPrompt + SYSTEM_PROMPT_SUFFIX },
        { role: 'user', content: userMessage },
      ],
      max_tokens: maxTokens,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `DeepSeek API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
};

// Main AI call function with fallback
export const callAI = async (systemPrompt, userMessage, maxTokens = 2048) => {
  const settings = getSettings();
  const { groqKey, deepseekKey, preferredProvider } = settings;

  // Check if any API key is available
  if (!groqKey && !deepseekKey) {
    throw new Error('NO_API_KEY');
  }

  const providers = {
    groq: { key: groqKey, call: callGroq },
    deepseek: { key: deepseekKey, call: callDeepseek },
  };

  // Determine order of providers to try
  const primary = preferredProvider || 'groq';
  const secondary = primary === 'groq' ? 'deepseek' : 'groq';
  const order = [primary, secondary];

  let lastError;

  for (const providerName of order) {
    const provider = providers[providerName];
    
    if (!provider.key) {
      continue;
    }

    try {
      const response = await provider.call(systemPrompt, userMessage, maxTokens, provider.key);
      return parseJSONResponse(response);
    } catch (error) {
      lastError = error;
      console.warn(`${providerName} API failed:`, error.message);
      // Continue to try next provider
    }
  }

  throw lastError || new Error('All AI providers failed');
};

// Call AI without JSON parsing (for chat responses)
export const callAIRaw = async (systemPrompt, userMessage, maxTokens = 2048) => {
  const settings = getSettings();
  const { groqKey, deepseekKey, preferredProvider } = settings;

  if (!groqKey && !deepseekKey) {
    throw new Error('NO_API_KEY');
  }

  const providers = {
    groq: { key: groqKey, call: callGroq },
    deepseek: { key: deepseekKey, call: callDeepseek },
  };

  const primary = preferredProvider || 'groq';
  const secondary = primary === 'groq' ? 'deepseek' : 'groq';
  const order = [primary, secondary];

  let lastError;

  for (const providerName of order) {
    const provider = providers[providerName];
    
    if (!provider.key) {
      continue;
    }

    try {
      // Call without the JSON enforcement suffix for raw chat
      const rawSystemPrompt = systemPrompt + `

Provide helpful, accurate, and detailed responses. Format code examples properly with markdown code blocks.`;
      
      const response = await fetch(providerName === 'groq' ? GROQ_ENDPOINT : DEEPSEEK_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${provider.key}`,
        },
        body: JSON.stringify({
          model: providerName === 'groq' ? GROQ_MODEL : DEEPSEEK_MODEL,
          messages: [
            { role: 'system', content: rawSystemPrompt },
            { role: 'user', content: userMessage },
          ],
          max_tokens: maxTokens,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || '';
    } catch (error) {
      lastError = error;
      console.warn(`${providerName} API failed:`, error.message);
    }
  }

  throw lastError || new Error('All AI providers failed');
};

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
    const response = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: 'user', content: 'Say "Connection successful" in exactly those words.' },
        ],
        max_tokens: 20,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';
    return { success: true, message: content };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Test DeepSeek connection
export const testDeepseekConnection = async (apiKey) => {
  try {
    const response = await fetch(DEEPSEEK_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        messages: [
          { role: 'user', content: 'Say "Connection successful" in exactly those words.' },
        ],
        max_tokens: 20,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';
    return { success: true, message: content };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Check if API keys are configured
export const hasAPIKeys = () => {
  const settings = getSettings();
  return !!(settings.groqKey || settings.deepseekKey);
};

// Get configured provider name
export const getConfiguredProvider = () => {
  const settings = getSettings();
  if (settings.groqKey && settings.deepseekKey) {
    return settings.preferredProvider === 'deepseek' ? 'DeepSeek (with Groq fallback)' : 'Groq (with DeepSeek fallback)';
  }
  if (settings.groqKey) return 'Groq';
  if (settings.deepseekKey) return 'DeepSeek';
  return 'Not configured';
};
