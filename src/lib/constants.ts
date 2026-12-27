import {
  CharacterProfile,
  DefaultGoalTemplate,
  GoalAnswer,
  GuidedQuestion,
} from "@/types/vision";

export const DEFAULT_GOALS: DefaultGoalTemplate[] = [
  {
    slug: "fitness-transformation",
    title: "Fitness and physical transformation",
    category: "fitness",
    description:
      "Build sustainable strength, endurance, and daily energy through grounded, consistent training.",
    sampleImage: "/vision-samples/fitness.jpg",
    suggestedDeadline: "2027-09-30",
    suggestedEmotions: "Quiet strength, discipline, grounded pride",
    suggestedEnvironment: "Sunlit minimalist home gym or calm early-morning park trail",
  },
  {
    slug: "career-growth",
    title: "Career and professional growth",
    category: "career",
    description:
      "Step into meaningful leadership, deeper craft, and work that earns trust and autonomy.",
    sampleImage: "/vision-samples/personal-dev.jpg",
    suggestedDeadline: "2027-10-31",
    suggestedEmotions: "Calm authority, clarity, quiet fulfillment",
    suggestedEnvironment: "Warm architectural studio office with natural daylight and oak desk",
  },
  {
    slug: "education-success",
    title: "Education and academic success",
    category: "education",
    description:
      "Master a demanding discipline, complete key milestones, and cultivate deep intellectual curiosity.",
    sampleImage: "/vision-samples/personal-dev.jpg",
    suggestedDeadline: "2027-06-30",
    suggestedEmotions: "Curiosity, composure, earned confidence",
    suggestedEnvironment: "Quiet sunlit library or warm modern study desk with open books",
  },
  {
    slug: "financial-independence",
    title: "Financial independence",
    category: "finance",
    description:
      "Create lasting stability, intentional savings, and calm freedom over your time and choices.",
    sampleImage: "/vision-samples/personal-dev.jpg",
    suggestedDeadline: "2027-12-31",
    suggestedEmotions: "Peace of mind, steady security, intentionality",
    suggestedEnvironment: "Bright minimalist home workspace overlooking greenery with a journal",
  },
  {
    slug: "personal-development",
    title: "Personal development",
    category: "personal-dev",
    description:
      "Deepen self-awareness, emotional steadiness, and intentional daily rituals that compound.",
    sampleImage: "/vision-samples/personal-dev.jpg",
    suggestedDeadline: "2027-12-01",
    suggestedEmotions: "Stillness, self-trust, quiet warmth",
    suggestedEnvironment: "Serene morning reading nook with linen curtains and leather journal",
  },
  {
    slug: "communication-confidence",
    title: "Communication and confidence",
    category: "communication",
    description:
      "Speak with calm conviction, listen deeply, and carry natural presence in any room.",
    sampleImage: "/vision-samples/fitness.jpg",
    suggestedDeadline: "2027-08-31",
    suggestedEmotions: "Grounded poise, warmth, authentic conviction",
    suggestedEnvironment: "Intimate modern conference room or boutique talk space with natural wood",
  },
  {
    slug: "lifestyle-environment",
    title: "Lifestyle and dream environment",
    category: "lifestyle",
    description:
      "Shape a restorative living space and slower daily rhythm aligned with who you are becoming.",
    sampleImage: "/vision-samples/personal-dev.jpg",
    suggestedDeadline: "2027-11-15",
    suggestedEmotions: "Serenity, gratitude, quiet belonging",
    suggestedEnvironment: "Warm plaster-walled contemporary apartment filled with morning light",
  },
  {
    slug: "travel-experiences",
    title: "Travel and experiences",
    category: "travel",
    description:
      "Explore places that widen your perspective and collect unhurried, unforgettable memories.",
    sampleImage: "/vision-samples/fitness.jpg",
    suggestedDeadline: "2027-10-15",
    suggestedEmotions: "Grounded awe, openness, gratitude",
    suggestedEnvironment: "Misty coastal hillside terrace or quiet alpine overlook at golden hour",
  },
];

export const GUIDED_QUESTIONS: GuidedQuestion[] = [
  {
    index: 0,
    key: "achievement",
    label: "The Vision",
    question: "What exactly do you want to achieve?",
    helper: "Be specific and realistic—describe the tangible milestone as if you are telling a quiet friend.",
    placeholder: "e.g., Run a strong half marathon comfortably and maintain a consistent four-day strength routine.",
    inputType: "textarea",
  },
  {
    index: 1,
    key: "currentSituation",
    label: "Where You Are",
    question: "What is your current situation?",
    helper: "Honesty anchors realism. This helps shape an achievable, believable transformation.",
    placeholder: "e.g., I work long desk hours, train inconsistently once or twice a week, and often feel low on afternoon energy.",
    inputType: "textarea",
  },
  {
    index: 2,
    key: "targetResult",
    label: "Target Result",
    question: "What is your target result?",
    helper: "What observable outcome will tell you this vision has become real?",
    placeholder: "e.g., Completing 21 km under 2 hours, feeling noticeably stronger and rested, with healthier posture.",
    inputType: "textarea",
  },
  {
    index: 3,
    key: "deadline",
    label: "Target Date",
    question: "What is your deadline?",
    helper: "Choose a realistic date in 2027 (or earlier) that gives steady effort room to compound.",
    placeholder: "2027-09-30",
    inputType: "date",
  },
  {
    index: 4,
    key: "habitsActions",
    label: "Daily Practice",
    question: "What habits or actions will help you achieve it?",
    helper: "Small repeatable behaviors become the visual story and atmosphere of your future self.",
    placeholder: "e.g., Morning mobility before work, three scheduled runs a week, cooking whole-food dinners, sleeping by 10:45 PM.",
    inputType: "textarea",
  },
  {
    index: 5,
    key: "environment",
    label: "The Scene",
    question: "What environment should be shown in the image?",
    helper: "Describe the light, textures, room, or landscape where this version of you naturally belongs.",
    placeholder: "e.g., A sunlit tree-lined park path at early golden hour, warm natural morning haze, minimalist running gear.",
    inputType: "textarea",
    suggestions: [
      "Sunlit minimalist apartment",
      "Early-morning park path",
      "Warm architectural studio",
      "Quiet wooden library",
      "Golden-hour coastal terrace",
    ],
  },
  {
    index: 6,
    key: "emotions",
    label: "Emotional Tone",
    question: "What emotions should the image communicate?",
    helper: "Avoid exaggerated euphoria. Focus on quiet, believable feelings you truly want to live inside.",
    placeholder: "e.g., Quiet pride, calm determination, grounded peace, steady focus.",
    inputType: "textarea",
    suggestions: [
      "Calm confidence",
      "Quiet pride",
      "Peaceful clarity",
      "Grounded joy",
      "Steady focus",
      "Warm gratitude",
    ],
  },
];

export const EMPTY_ANSWERS: GoalAnswer = {
  achievement: "",
  currentSituation: "",
  targetResult: "",
  deadline: "2027-09-30",
  habitsActions: "",
  environment: "",
  emotions: "",
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_CHARACTER_PROFILE: CharacterProfile = {
  ageRange: "late 20s",
  presentation: "adult",
  appearance: "thoughtful grounded South Asian person with warm brown skin",
  hairStyle: "short neatly groomed dark hair, light natural stubble",
  build: "natural healthy proportions",
  styleAesthetic: "minimalist understated neutral wardrobe in linen, cotton, and charcoal knitwear",
};

export const IMAGE_QUALITY_RULES = [
  "Photorealistic 35mm documentary photography appearance",
  "Emotionally grounded, unforced expressions",
  "Natural, realistic human proportions",
  "Physically believable lighting and real-world environments",
  "Consistent character appearance across every goal image",
  "No exaggerated, hyper-glamorized, or unrealistic transformations",
  "Cinematic natural color grading and shallow depth of field",
];

export const DAILY_MOTIVATIONS: Array<{ quote: string; author: string; focus: string }> = [
  {
    quote: "You do not rise to the dramatic leap. You quietly become the daily room you step into.",
    author: "My Vision 2027 Studio",
    focus: "Consistency over intensity",
  },
  {
    quote: "A realistic vision feels calm in the chest—recognizable enough that your habits can walk toward it today.",
    author: "My Vision 2027 Studio",
    focus: "Grounded ambition",
  },
  {
    quote: "Protect the mornings that shape your craft, your body, and your clarity before the noise arrives.",
    author: "My Vision 2027 Studio",
    focus: "Intentional rhythm",
  },
  {
    quote: "Every quiet promise kept to yourself builds a steadier kind of confidence than applause ever could.",
    author: "My Vision 2027 Studio",
    focus: "Self-trust",
  },
  {
    quote: "Notice how small changes in light, posture, and environment begin to change the story you believe.",
    author: "My Vision 2027 Studio",
    focus: "Environment design",
  },
  {
    quote: "Clarity is kind. Knowing what matters in 2027 lets you let go of everything that doesn't.",
    author: "My Vision 2027 Studio",
    focus: "Selective focus",
  },
  {
    quote: "Progress rarely looks theatrical. Most of the transformation happens on ordinary Tuesdays.",
    author: "My Vision 2027 Studio",
    focus: "Steady execution",
  },
];

export const CATEGORY_SAMPLE_IMAGE_MAP: Record<string, string> = {
  fitness: "/vision-samples/fitness.jpg",
  career: "/vision-samples/personal-dev.jpg",
  education: "/vision-samples/personal-dev.jpg",
  finance: "/vision-samples/personal-dev.jpg",
  "personal-dev": "/vision-samples/personal-dev.jpg",
  communication: "/vision-samples/fitness.jpg",
  lifestyle: "/vision-samples/personal-dev.jpg",
  travel: "/vision-samples/fitness.jpg",
  custom: "/vision-samples/personal-dev.jpg",
};
