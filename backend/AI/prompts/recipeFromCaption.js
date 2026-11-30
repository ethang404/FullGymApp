// ---------------------------------------------
// Prompt: extract a recipe from a TikTok caption.
// Everything specific to this prompt lives here:
//   buildPrompt - the text sent to Gemini
//   schema      - the JSON shape Gemini must answer in
//   config      - this prompt's settings (override geminiClient's DEFAULT_CONFIG)
//   validate    - cleans Gemini's answer; returns null if it isn't a usable recipe
// ---------------------------------------------

const MAX_CAPTION_CHARS = 4000; // TikTok captions are short; this is just a defensive cap

const schema = {
	type: "OBJECT",
	properties: {
		is_recipe: { type: "BOOLEAN" },
		name: { type: "STRING" },
		servings: { type: "NUMBER" },
		ingredients: { type: "ARRAY", items: { type: "STRING" } },
		instructions: { type: "ARRAY", items: { type: "STRING" } },
	},
	required: ["is_recipe", "ingredients", "instructions"],
	propertyOrdering: ["is_recipe", "name", "servings", "ingredients", "instructions"],
};

const config = {
	temperature: 0.2,
	maxOutputTokens: 1024,
	thinkingBudget: 0, // task is simple parsing, no thinking needed
};

function buildPrompt(captionText) {
	return `You are extracting a cooking recipe from a TikTok video's caption text. The caption may be messy, use emoji, hashtags, or informal shorthand, and often omits explicit step-by-step instructions.

Caption:
"""
${captionText.slice(0, MAX_CAPTION_CHARS)}
"""

Decide whether this caption describes an actual food recipe — i.e. it names specific ingredients and/or steps for cooking or preparing a dish. Captions that are just hashtags, opinions, reactions, or unrelated content are NOT recipes.

Respond with JSON only, matching this shape:
- is_recipe: true only if you can confidently identify at least a partial ingredient list from the caption
- name: a short recipe title if one is apparent, otherwise omit
- servings: a number only if the caption explicitly states how many servings/people it makes, otherwise omit
- ingredients: an array of natural-language ingredient line strings, e.g. "2 lbs ground turkey", "1/2 cup chopped parsley" — include quantities/units exactly as stated when given, one ingredient per array entry. Do NOT return objects, only plain strings.
- instructions: an array of plain-text step strings in the order they should be performed. If the caption gives no explicit steps, return an empty array — do not invent steps.

If this is not a recipe, or you cannot find any ingredients, set is_recipe to false and return empty arrays for ingredients and instructions.`;
}

// The schema guarantees the shape; this checks the values. Trims strings,
// drops empty entries, and turns unusable name/servings into null.
// Returns null when Gemini says it's not a recipe or no ingredients survive.
function cleanStrings(list) {
	return Array.isArray(list) ? list.map((s) => String(s).trim()).filter(Boolean) : [];
}

function validate(raw) {
	const ingredients = cleanStrings(raw?.ingredients);
	if (!raw?.is_recipe || ingredients.length === 0) return null;

	return {
		name: typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : null,
		servings: typeof raw.servings === "number" && Number.isFinite(raw.servings) && raw.servings > 0 ? raw.servings : null,
		ingredients,
		instructions: cleanStrings(raw.instructions),
	};
}

module.exports = { buildPrompt, schema, config, validate, MAX_CAPTION_CHARS };
