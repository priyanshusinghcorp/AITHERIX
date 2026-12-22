# Model & Thinking Controls

AITHERIX fetches live model lists from Groq, Gemini, and OpenRouter when their API keys are configured. Cloudflare Workers AI uses a small built-in default list.

## Default startup model

On a fresh session (no saved preference), AITHERIX starts on **Groq** with `openai/gpt-oss-120b` (falling back to `openai/gpt-oss-20b` or the first available `openai/*` model on Groq).

## Effort mapping

Providers don't share one standard reasoning parameter, so the effort selector only appears when the selected model reports support:

- **Groq reasoning models**: `reasoning_effort` (`low`, `medium`, `high`)
- **Gemini 3/4**: `thinkingConfig.thinkingLevel`
- **Gemini 2.5**: `thinkingConfig.thinkingBudget`
- **OpenRouter reasoning models**: `reasoning.effort` when advertised by the model catalogue
- **Other models**: selector stays hidden and provider defaults are used

If a provider changes supported parameters and returns an error, refresh the model list or switch effort back to **Auto**.
