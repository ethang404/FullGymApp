const { buildPrompt, validate, MAX_CAPTION_CHARS } = require("../prompts/recipeFromCaption");

describe("recipeFromCaption.buildPrompt", () => {
	test("includes the caption text", () => {
		expect(buildPrompt("2 lbs ground turkey meatballs")).toContain("2 lbs ground turkey meatballs");
	});

	test("caps very long captions", () => {
		const prompt = buildPrompt("a".repeat(MAX_CAPTION_CHARS + 500));
		expect(prompt).toContain("a".repeat(MAX_CAPTION_CHARS));
		expect(prompt).not.toContain("a".repeat(MAX_CAPTION_CHARS + 1));
	});
});

describe("recipeFromCaption.validate", () => {
	test("passes a clean recipe through", () => {
		expect(
			validate({
				is_recipe: true,
				name: "Turkey Meatballs",
				servings: 4,
				ingredients: ["2 lbs ground turkey", "1 tbsp garlic powder"],
				instructions: ["Mix everything", "Cook for 20 minutes"],
			})
		).toEqual({
			name: "Turkey Meatballs",
			servings: 4,
			ingredients: ["2 lbs ground turkey", "1 tbsp garlic powder"],
			instructions: ["Mix everything", "Cook for 20 minutes"],
		});
	});

	test("trims strings and drops empty entries", () => {
		const result = validate({
			is_recipe: true,
			name: "  Pancakes  ",
			ingredients: ["", "  2 eggs ", "   "],
			instructions: [" Whisk ", ""],
		});
		expect(result.name).toBe("Pancakes");
		expect(result.ingredients).toEqual(["2 eggs"]);
		expect(result.instructions).toEqual(["Whisk"]);
	});

	test.each([
		["missing", undefined],
		["zero", 0],
		["negative", -2],
		["not a number", "4"],
	])("servings %s becomes null", (_label, servings) => {
		expect(validate({ is_recipe: true, servings, ingredients: ["1 egg"], instructions: [] }).servings).toBeNull();
	});

	test("blank or missing name becomes null", () => {
		expect(validate({ is_recipe: true, name: "   ", ingredients: ["1 egg"], instructions: [] }).name).toBeNull();
		expect(validate({ is_recipe: true, ingredients: ["1 egg"], instructions: [] }).name).toBeNull();
	});

	test("missing instructions becomes an empty array", () => {
		expect(validate({ is_recipe: true, ingredients: ["1 egg"] }).instructions).toEqual([]);
	});

	test("returns null when Gemini says it's not a recipe", () => {
		expect(validate({ is_recipe: false, ingredients: ["1 egg"], instructions: [] })).toBeNull();
	});

	test("returns null when no ingredients survive cleaning", () => {
		expect(validate({ is_recipe: true, ingredients: [], instructions: [] })).toBeNull();
		expect(validate({ is_recipe: true, ingredients: ["", "  "], instructions: [] })).toBeNull();
	});

	test("returns null for a missing/garbage answer", () => {
		expect(validate(null)).toBeNull();
		expect(validate({})).toBeNull();
	});
});
