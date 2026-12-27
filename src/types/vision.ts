export type GoalCategory =
  | "fitness"
  | "career"
  | "education"
  | "finance"
  | "personal-dev"
  | "communication"
  | "lifestyle"
  | "travel"
  | "custom";

export type GoalStatus =
  | "selected"
  | "questions_in_progress"
  | "prompt_ready"
  | "image_generated"
  | "saved"
  | "completed";

export type WorkflowView =
  | "landing"
  | "select"
  | "questions"
  | "prompt"
  | "generate"
  | "dashboard"
  | "gallery";

export interface GoalAnswer {
  achievement: string;
  currentSituation: string;
  targetResult: string;
  deadline: string;
  habitsActions: string;
  environment: string;
  emotions: string;
  completedAt?: string;
  updatedAt: string;
}

export type AnswerFieldKey = keyof Pick<
  GoalAnswer,
  | "achievement"
  | "currentSituation"
  | "targetResult"
  | "deadline"
  | "habitsActions"
  | "environment"
  | "emotions"
>;

export interface VisionImageRecord {
  id: string;
  goalId: string;
  analysisSummary: string;
  prompt: string;
  negativeConstraints: string;
  imageUrl: string;
  storagePath?: string;
  provider: "gemini" | "openai" | "demo";
  model: string;
  isSaved: boolean;
  createdAt: string;
}

export interface GoalRecord {
  id: string;
  slug: string;
  title: string;
  category: GoalCategory;
  description: string;
  isCustom: boolean;
  targetDate?: string;
  status: GoalStatus;
  progress: number; // 0-100
  sortOrder: number;
  answers: GoalAnswer;
  currentPrompt?: string;
  analysisSummary?: string;
  negativeConstraints?: string;
  images: VisionImageRecord[];
  activeImageId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CharacterProfile {
  ageRange: string;
  presentation: string;
  appearance: string;
  hairStyle: string;
  build: string;
  styleAesthetic: string;
}

export interface DefaultGoalTemplate {
  slug: string;
  title: string;
  category: GoalCategory;
  description: string;
  sampleImage: string;
  suggestedDeadline: string;
  suggestedEmotions: string;
  suggestedEnvironment: string;
}

export interface GuidedQuestion {
  index: number;
  key: AnswerFieldKey;
  label: string;
  question: string;
  helper: string;
  placeholder: string;
  inputType: "textarea" | "date" | "text";
  suggestions?: string[];
}

export interface StudioCapabilities {
  supabaseConfigured: boolean;
  imageProvider: "gemini" | "openai" | "demo";
  promptProvider: "gemini" | "openai" | "local";
}

export interface UserSession {
  id: string;
  email: string;
  displayName: string;
  mode: "supabase" | "local";
}

// ============================================================
// Phase 2: Command Center Pages, Metrics, Habits, Journal & Analytics
// ============================================================

export type AppPage =
  | "landing"
  | "overview"
  | "goals"
  | "goal-detail"
  | "studio"
  | "analytics"
  | "journal"
  | "habits"
  | "achievements"
  | "gallery"
  | "settings";

export type MetricDirection = "higher_better" | "lower_better";

export interface GoalMetric {
  id: string;
  goalId: string;
  name: string;
  unit: string;
  baselineValue?: number;
  targetValue?: number;
  direction: MetricDirection;
  isCustom: boolean;
  createdAt: string;
}

export interface MetricEntry {
  id: string;
  goalId: string;
  metricId: string;
  value: number;
  note: string;
  recordedAt: string; // ISO timestamp
  createdAt: string;
}

export interface HabitRecord {
  id: string;
  goalId?: string;
  title: string;
  category: GoalCategory;
  targetDaysPerWeek: number; // 1-7
  createdAt: string;
}

export interface HabitLogRecord {
  id: string;
  habitId: string;
  logDate: string; // YYYY-MM-DD
  status: "completed" | "missed";
  note: string;
  createdAt: string;
}

export interface JournalEntryRecord {
  id: string;
  entryDate: string; // YYYY-MM-DD
  mood: number; // 1-5
  energy: number; // 1-5
  gratitude: string;
  topWin: string;
  lesson: string;
  reflection: string;
  createdAt: string;
  updatedAt: string;
}

export interface PriorityItem {
  id: string;
  goalId?: string;
  title: string;
  dueDate: string; // YYYY-MM-DD
  isDone: boolean;
  createdAt: string;
}

export interface AchievementRecord {
  id: string;
  goalId?: string;
  title: string;
  description: string;
  achievedAt: string; // ISO timestamp
  isAuto: boolean;
}

export type DateRangePreset = "7d" | "30d" | "90d" | "ytd" | "custom";

export interface DateRangeFilter {
  preset: DateRangePreset;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export interface GrowthStore {
  metrics: GoalMetric[];
  metricEntries: MetricEntry[];
  habits: HabitRecord[];
  habitLogs: HabitLogRecord[];
  journalEntries: JournalEntryRecord[];
  priorities: PriorityItem[];
  achievements: AchievementRecord[];
  displayName: string;
}
