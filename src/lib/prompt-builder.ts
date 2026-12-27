import { CharacterProfile, GoalAnswer, GoalCategory } from "@/types/vision";
import { IMAGE_QUALITY_RULES } from "@/lib/constants";

export interface PromptBuildInput {
  goalTitle: string;
  category: GoalCategory;
  answers: GoalAnswer;
  character: CharacterProfile;
}

export interface PromptBuildResult {
  analysisSummary: string;
  prompt: string;
  negativeConstraints: string;
  qualityChecklist: string[];
}

const CATEGORY_VISUAL_CUES: Record<GoalCategory, string> = {
  fitness:
    "candid post-training moment or calm active movement, natural skin texture with subtle sheen of effort, realistic athletic wear in muted charcoal or warm stone tones",
  career:
    "engaged in thoughtful real-world work, authentic workspace details like oak desk, paper notebook, matte laptop, soft window reflections, tailored smart-casual neutral layers",
  education:
    "deeply absorbed in study with open hardcover books, handwritten margin notes, ceramic mug, warm architectural desk lamp balanced with natural daylight",
  finance:
    "composed, unhurried reflection over a clean desk with a minimalist journal and warm natural light overlooking greenery, quiet visual cues of order and long-term security",
  "personal-dev":
    "quiet morning stillness, leather-bound journal and pen, soft linen textures, natural greenery, authentic contemplative posture",
  communication:
    "speaking calmly and thoughtfully in a real intimate room with a small softly blurred attentive audience, natural hand gesture, warm human presence",
  lifestyle:
    "everyday restorative ritual inside a sunlit, lived-in minimalist home with plaster walls, natural wood, ceramics, and sheer linen curtains",
  travel:
    "unhurried observational moment from a three-quarter angle overlooking a serene real-world coastal or alpine landscape in late afternoon light, subtle canvas daypack",
  custom:
    "grounded, believable documentary scene anchored in real-world textures, authentic personal items, and unforced human presence",
};

export function formatDeadlineHuman(dateStr: string): string {
  if (!dateStr) return "2027";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function buildCharacterAnchor(character: CharacterProfile): string {
  const parts = [
    character.appearance?.trim() || "grounded, approachable adult",
    character.ageRange?.trim() ? `in their ${character.ageRange.trim()}` : "",
    character.hairStyle?.trim() ? `with ${character.hairStyle.trim()}` : "",
    character.build?.trim() ? `with ${character.build.trim()}` : "",
    character.styleAesthetic?.trim()
      ? `dressed in ${character.styleAesthetic.trim()}`
      : "",
  ].filter(Boolean);

  return parts.join(", ");
}

export function analyzeAndBuildPrompt(input: PromptBuildInput): PromptBuildResult {
  const { goalTitle, category, answers, character } = input;

  const achievement = answers.achievement.trim() || goalTitle;
  const targetResult = answers.targetResult.trim() || achievement;
  const habits = answers.habitsActions.trim();
  const environment =
    answers.environment.trim() || "calm, sunlit real-world space with natural wood and warm neutral textures";
  const emotions =
    answers.emotions.trim() || "calm confidence, quiet pride, and grounded peace";
  const deadlineLabel = formatDeadlineHuman(answers.deadline);
  const categoryCue = CATEGORY_VISUAL_CUES[category] ?? CATEGORY_VISUAL_CUES.custom;
  const characterAnchor = buildCharacterAnchor(character);

  const analysisSummary = [
    `This vision translates "${goalTitle}" into a grounded ${deadlineLabel} moment rather than a distant fantasy.`,
    `Core narrative: moving from ${
      answers.currentSituation.trim()
        ? `"${answers.currentSituation.trim().slice(0, 120)}${answers.currentSituation.trim().length > 120 ? "…" : ""}"`
        : "today's starting baseline"
    } toward "${targetResult.slice(0, 140)}${targetResult.length > 140 ? "…" : ""}".`,
    habits
      ? `Visual habits woven in: ${habits.slice(0, 120)}${habits.length > 120 ? "…" : ""}.`
      : "Focus is centered on natural daily posture and realistic environment cues.",
    `Emotional anchor: ${emotions}. Character consistency lock keeps identity, proportions, and understated wardrobe cohesive across your entire 2027 gallery.`,
  ].join(" ");

  const promptParts = [
    `Editorial 35mm documentary photograph representing an achievable, real-world moment for the goal "${goalTitle}" (${deadlineLabel}).`,
    `Consistent subject: ${characterAnchor}. Keep natural facial features, authentic skin texture, and realistic human proportions identical across the series.`,
    `Scene & action: The subject is living the result of "${achievement}" — specifically evoking "${targetResult}". ${categoryCue}.`,
    habits
      ? `Subtle environmental cues reflecting daily habits (${habits}) placed naturally in the frame without staging or clutter.`
      : "",
    `Environment & lighting: ${environment}. Warm natural directional daylight, muted ivory, charcoal, soft wood, and subtle golden-hour undertones. Real architectural textures and lived-in authenticity.`,
    `Expression & emotion: ${emotions}. Emotionally grounded, candid, unposed, looking slightly off-camera or absorbed in the moment—never a fake stock-photo grin.`,
    `Camera & composition: Shot on a full-frame 35mm camera with a 50mm f/2.0 lens, shallow natural depth of field, subtle film grain, balanced editorial framing with generous breathing room, true-to-life color grading, museum-grade photorealism.`,
  ].filter(Boolean);

  const negativeConstraints = [
    "text, letters, logos, watermarks, captions, UI overlays",
    "unrealistic or exaggerated body transformations, bodybuilder exaggeration",
    "plastic airbrushed skin, uncanny valley faces, extra limbs or distorted hands",
    "surreal fantasy elements, floating objects, excessive luxury clichés, neon lighting",
    "fake stock-photo smiles, harsh flash photography, oversaturated HDR colors",
  ].join("; ");

  return {
    analysisSummary,
    prompt: promptParts.join(" "),
    negativeConstraints,
    qualityChecklist: IMAGE_QUALITY_RULES,
  };
}
