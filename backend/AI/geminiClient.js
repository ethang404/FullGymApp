// ---------------------------------------------
// Generic Gemini client. Knows how to talk to Gemini (request, timeout, retry,
// pulling the JSON answer out of the response) but nothing about any specific
// feature. Prompts live in ./prompts; each feature calls callGemini() with a
// prompt + schema, then validates the result itself.
//
// Thin wrapper around Gemini's generateContent REST endpoint, no SDK
// dependency, matching this backend's zero-HTTP-client-library convention.
// Structured output (response_mime_type + response_schema) constrains Gemini
// to return exactly the JSON shape we ask for.
//
// Every failure throws GeminiError with a message meant for server logs only.
// Callers catch it and re-throw their own user-facing error (e.g. DataError),
// so raw Gemini/API details never reach the client.
// ---------------------------------------------

const DEFAULT_CONFIG = {
	model: "gemini-2.5-flash", // overridden by GEMINI_MODEL env var, then by per-call config
	temperature: 0.2,
	maxOutputTokens: 1024,
	thinkingBudget: 0, // 0 = no thinking; raise for prompts that need reasoning
	timeoutMs: 20000,
	retryDelayMs: 750,
};

class GeminiError extends Error {
	constructor(message) {
		super(message);
		this.name = "GeminiError";
	}
}

function sleep(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

// One attempt at the POST, aborting after timeoutMs. Throws whatever fetchImpl
// throws (AbortError on timeout, or a network error) - caller decides whether
// that's worth retrying.
async function postToGemini(endpoint, body, apiKey, timeoutMs, fetchImpl) {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		return await fetchImpl(endpoint, {
			method: "POST",
			signal: controller.signal,
			headers: {
				"Content-Type": "application/json",
				"x-goog-api-key": apiKey,
			},
			body: JSON.stringify(body),
		});
	} finally {
		clearTimeout(timer);
	}
}

/**
 * Sends `prompt` to Gemini and returns the parsed JSON answer (shaped by `schema`).
 * `config` overrides any of DEFAULT_CONFIG for this call only.
 * `fetchImpl` is injectable for tests; defaults to global fetch.
 * Throws GeminiError on any failure.
 */
async function callGemini({ prompt, schema, config = {}, fetchImpl = fetch }) {
	const apiKey = process.env.GEMINI_API_KEY;
	if (!apiKey) {
		console.error("GEMINI_API_KEY is not set");
		throw new GeminiError("GEMINI_API_KEY is not set");
	}

	// Later keys win: defaults < GEMINI_MODEL env var < this call's config
	const settings = { ...DEFAULT_CONFIG, ...(process.env.GEMINI_MODEL && { model: process.env.GEMINI_MODEL }), ...config };
	const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${settings.model}:generateContent`;

	const body = {
		contents: [{ role: "user", parts: [{ text: prompt }] }],
		generationConfig: {
			response_mime_type: "application/json",
			response_schema: schema,
			temperature: settings.temperature,
			maxOutputTokens: settings.maxOutputTokens,
			thinkingConfig: { thinkingBudget: settings.thinkingBudget },
		},
	};

	// A stalled/timed-out request is usually a one-off (cold connection, a
	// brief network hiccup) rather than a persistent failure, so one quick
	// retry clears most of them.
	let res;
	try {
		res = await postToGemini(endpoint, body, apiKey, settings.timeoutMs, fetchImpl);
	} catch (err) {
		console.error("Gemini request failed, retrying once:", err);
		await sleep(settings.retryDelayMs);
		try {
			res = await postToGemini(endpoint, body, apiKey, settings.timeoutMs, fetchImpl);
		} catch (retryErr) {
			console.error("Gemini request failed again:", retryErr);
			throw new GeminiError("Gemini request failed after retry");
		}
	}

	if (!res.ok) {
		let errorBody;
		try {
			errorBody = await res.text();
		} catch {
			errorBody = "(couldn't read body)";
		}
		console.error(`Gemini returned HTTP ${res.status}:`, errorBody);
		throw new GeminiError(`Gemini returned HTTP ${res.status}`);
	}

	let payload;
	try {
		payload = await res.json();
	} catch {
		throw new GeminiError("Gemini response body was not JSON");
	}

	const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
	if (!text) {
		console.error("Gemini response missing candidate text:", JSON.stringify(payload).slice(0, 500));
		throw new GeminiError("Gemini response missing candidate text");
	}

	try {
		return JSON.parse(text);
	} catch {
		console.error("Gemini response was not valid JSON:", text.slice(0, 500));
		throw new GeminiError("Gemini answer was not valid JSON");
	}
}

module.exports = { callGemini, GeminiError, DEFAULT_CONFIG };
