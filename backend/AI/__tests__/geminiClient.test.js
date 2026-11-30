const { callGemini, GeminiError, DEFAULT_CONFIG } = require("../geminiClient");

// Fake fetch() response shaped like Gemini's: the JSON answer is a string
// nested at candidates[0].content.parts[0].text
const geminiOkResponse = (jsonPayload) => ({
	ok: true,
	status: 200,
	json: async () => ({
		candidates: [{ content: { parts: [{ text: JSON.stringify(jsonPayload) }] } }],
	}),
});

const timeoutError = () => Object.assign(new Error("aborted"), { name: "AbortError" });

const SCHEMA = { type: "OBJECT", properties: { ok: { type: "BOOLEAN" } } };

// retryDelayMs: 0 so retry tests don't actually wait
const call = (fetchImpl, config = {}) => callGemini({ prompt: "test prompt", schema: SCHEMA, config: { retryDelayMs: 0, ...config }, fetchImpl });

// Pulls the parsed request body out of the fake fetch's first call
const sentBody = (fetchImpl) => JSON.parse(fetchImpl.mock.calls[0][1].body);
const sentUrl = (fetchImpl) => fetchImpl.mock.calls[0][0];

describe("callGemini", () => {
	const ORIGINAL_ENV = process.env;

	beforeEach(() => {
		process.env = { ...ORIGINAL_ENV, GEMINI_API_KEY: "test-key" };
		delete process.env.GEMINI_MODEL;
		jest.spyOn(console, "error").mockImplementation(() => {}); // keep expected error logs out of test output
	});

	afterEach(() => {
		console.error.mockRestore();
	});

	afterAll(() => {
		process.env = ORIGINAL_ENV;
	});

	test("returns Gemini's parsed JSON answer", async () => {
		const fetchImpl = jest.fn().mockResolvedValue(geminiOkResponse({ ok: true }));
		await expect(call(fetchImpl)).resolves.toEqual({ ok: true });
	});

	test("sends prompt, schema, API key and default settings", async () => {
		const fetchImpl = jest.fn().mockResolvedValue(geminiOkResponse({ ok: true }));
		await call(fetchImpl);

		expect(sentUrl(fetchImpl)).toContain(`/models/${DEFAULT_CONFIG.model}:generateContent`);
		expect(fetchImpl.mock.calls[0][1].headers["x-goog-api-key"]).toBe("test-key");

		const body = sentBody(fetchImpl);
		expect(body.contents[0].parts[0].text).toBe("test prompt");
		expect(body.generationConfig.response_schema).toEqual(SCHEMA);
		expect(body.generationConfig.temperature).toBe(DEFAULT_CONFIG.temperature);
		expect(body.generationConfig.maxOutputTokens).toBe(DEFAULT_CONFIG.maxOutputTokens);
		expect(body.generationConfig.thinkingConfig.thinkingBudget).toBe(DEFAULT_CONFIG.thinkingBudget);
	});

	test("per-call config overrides defaults", async () => {
		const fetchImpl = jest.fn().mockResolvedValue(geminiOkResponse({ ok: true }));
		await call(fetchImpl, { model: "gemini-test-pro", temperature: 0.9, maxOutputTokens: 4096, thinkingBudget: 512 });

		expect(sentUrl(fetchImpl)).toContain("/models/gemini-test-pro:generateContent");
		const { generationConfig } = sentBody(fetchImpl);
		expect(generationConfig.temperature).toBe(0.9);
		expect(generationConfig.maxOutputTokens).toBe(4096);
		expect(generationConfig.thinkingConfig.thinkingBudget).toBe(512);
	});

	test("GEMINI_MODEL env var overrides the default model, per-call config overrides both", async () => {
		process.env.GEMINI_MODEL = "gemini-env-model";
		const fetchImpl = jest.fn().mockResolvedValue(geminiOkResponse({ ok: true }));

		await call(fetchImpl);
		expect(sentUrl(fetchImpl)).toContain("/models/gemini-env-model:");

		fetchImpl.mockClear();
		await call(fetchImpl, { model: "gemini-call-model" });
		expect(sentUrl(fetchImpl)).toContain("/models/gemini-call-model:");
	});

	test("missing API key fails fast without calling fetch", async () => {
		delete process.env.GEMINI_API_KEY;
		const fetchImpl = jest.fn();
		await expect(call(fetchImpl)).rejects.toThrow(GeminiError);
		expect(fetchImpl).not.toHaveBeenCalled();
	});

	test("HTTP error status throws GeminiError", async () => {
		const fetchImpl = jest.fn().mockResolvedValue({ ok: false, status: 429, text: async () => "rate limited" });
		await expect(call(fetchImpl)).rejects.toThrow(GeminiError);
	});

	test("non-JSON answer text throws GeminiError", async () => {
		const fetchImpl = jest.fn().mockResolvedValue({
			ok: true,
			status: 200,
			json: async () => ({ candidates: [{ content: { parts: [{ text: "not json" }] } }] }),
		});
		await expect(call(fetchImpl)).rejects.toThrow(GeminiError);
	});

	test("response with no candidate text throws GeminiError", async () => {
		const fetchImpl = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ candidates: [] }) });
		await expect(call(fetchImpl)).rejects.toThrow(GeminiError);
	});

	test("network/timeout error retries once, then throws GeminiError", async () => {
		const fetchImpl = jest.fn().mockRejectedValue(timeoutError());
		await expect(call(fetchImpl)).rejects.toThrow(GeminiError);
		expect(fetchImpl).toHaveBeenCalledTimes(2); // first attempt + one retry
	});

	test("recovers when the first attempt times out but the retry succeeds", async () => {
		const fetchImpl = jest.fn().mockRejectedValueOnce(timeoutError()).mockResolvedValueOnce(geminiOkResponse({ ok: true }));
		await expect(call(fetchImpl)).resolves.toEqual({ ok: true });
		expect(fetchImpl).toHaveBeenCalledTimes(2);
	});
});
