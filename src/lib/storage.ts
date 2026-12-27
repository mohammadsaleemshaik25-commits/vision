import { CharacterProfile, GoalRecord, UserSession } from "@/types/vision";
import { DEFAULT_CHARACTER_PROFILE } from "@/lib/constants";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const STORAGE_KEY_GOALS = "mv2027_goals_v1";
const STORAGE_KEY_CHARACTER = "mv2027_character_v1";
const STORAGE_KEY_LOCAL_USER = "mv2027_local_user_v1";

export function loadLocalGoals(): GoalRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_GOALS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalGoals(goals: GoalRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY_GOALS, JSON.stringify(goals));
  } catch {
    // Handle quota errors gracefully (e.g., very large base64 images)
    try {
      const compact = goals.map((g) => ({
        ...g,
        images: g.images.slice(-2),
      }));
      window.localStorage.setItem(STORAGE_KEY_GOALS, JSON.stringify(compact));
    } catch {
      // Ignore if still unable to write
    }
  }
}

export function loadLocalCharacter(): CharacterProfile {
  if (typeof window === "undefined") return DEFAULT_CHARACTER_PROFILE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CHARACTER);
    if (!raw) return DEFAULT_CHARACTER_PROFILE;
    return { ...DEFAULT_CHARACTER_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CHARACTER_PROFILE;
  }
}

export function saveLocalCharacter(profile: CharacterProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY_CHARACTER, JSON.stringify(profile));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadLocalUser(): UserSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_LOCAL_USER);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveLocalUser(user: UserSession | null): void {
  if (typeof window === "undefined") return;
  if (!user) {
    window.localStorage.removeItem(STORAGE_KEY_LOCAL_USER);
    return;
  }
  window.localStorage.setItem(STORAGE_KEY_LOCAL_USER, JSON.stringify(user));
}

// Supabase Sync Helpers (activated automatically when user signs in via Supabase Auth)
export async function syncCharacterToSupabase(userId: string, profile: CharacterProfile) {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;
  await supabase.from("character_profiles").upsert(
    {
      user_id: userId,
      age_range: profile.ageRange,
      presentation: profile.presentation,
      appearance: profile.appearance,
      hair_style: profile.hairStyle,
      build: profile.build,
      style_aesthetic: profile.styleAesthetic,
    },
    { onConflict: "user_id" }
  );
}

export async function syncGoalToSupabase(userId: string, goal: GoalRecord) {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;

  await supabase.from("goals").upsert({
    id: goal.id,
    user_id: userId,
    slug: goal.slug,
    title: goal.title,
    category: goal.category,
    description: goal.description,
    is_custom: goal.isCustom,
    target_date: goal.targetDate || null,
    status: goal.status,
    progress: goal.progress,
    sort_order: goal.sortOrder,
  });

  await supabase.from("goal_answers").upsert(
    {
      user_id: userId,
      goal_id: goal.id,
      achievement: goal.answers.achievement,
      current_situation: goal.answers.currentSituation,
      target_result: goal.answers.targetResult,
      deadline: goal.answers.deadline,
      habits_actions: goal.answers.habitsActions,
      environment: goal.answers.environment,
      emotions: goal.answers.emotions,
      completed_at: goal.answers.completedAt || null,
    },
    { onConflict: "goal_id" }
  );

  const activeImage = goal.images.find((img) => img.id === goal.activeImageId);
  if (activeImage) {
    await supabase.from("vision_images").upsert({
      id: activeImage.id,
      user_id: userId,
      goal_id: goal.id,
      analysis_summary: activeImage.analysisSummary,
      prompt: activeImage.prompt,
      negative_constraints: activeImage.negativeConstraints,
      image_url: activeImage.imageUrl,
      storage_path: activeImage.storagePath || null,
      provider: activeImage.provider,
      model: activeImage.model,
      is_active: true,
      is_saved: activeImage.isSaved,
    });
  }
}

export async function fetchAllFromSupabase(userId: string): Promise<{
  goals: GoalRecord[];
  character: CharacterProfile;
} | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;

  const [goalsRes, answersRes, imagesRes, charRes] = await Promise.all([
    supabase
      .from("goals")
      .select("*")
      .eq("user_id", userId)
      .order("sort_order", { ascending: true }),
    supabase.from("goal_answers").select("*").eq("user_id", userId),
    supabase
      .from("vision_images")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
    supabase.from("character_profiles").select("*").eq("user_id", userId).maybeSingle(),
  ]);

  if (goalsRes.error) return null;

  const answerMap = new Map<string, Record<string, string | null>>();
  (answersRes.data ?? []).forEach((a) => answerMap.set(a.goal_id, a));

  const imagesMap = new Map<string, GoalRecord["images"]>();
  (imagesRes.data ?? []).forEach((img) => {
    const list = imagesMap.get(img.goal_id) ?? [];
    list.push({
      id: img.id,
      goalId: img.goal_id,
      analysisSummary: img.analysis_summary ?? "",
      prompt: img.prompt ?? "",
      negativeConstraints: img.negative_constraints ?? "",
      imageUrl: img.image_url,
      storagePath: img.storage_path ?? undefined,
      provider: img.provider ?? "demo",
      model: img.model ?? "editorial-preview",
      isSaved: Boolean(img.is_saved),
      createdAt: img.created_at,
    });
    imagesMap.set(img.goal_id, list);
  });

  const goals: GoalRecord[] = (goalsRes.data ?? []).map((g) => {
    const ans = answerMap.get(g.id);
    const imgs = imagesMap.get(g.id) ?? [];
    const latestImg = imgs[imgs.length - 1];
    return {
      id: g.id,
      slug: g.slug,
      title: g.title,
      category: g.category,
      description: g.description ?? "",
      isCustom: Boolean(g.is_custom),
      targetDate: g.target_date ?? undefined,
      status: g.status,
      progress: g.progress ?? 0,
      sortOrder: g.sort_order ?? 0,
      answers: {
        achievement: ans?.achievement ?? "",
        currentSituation: ans?.current_situation ?? "",
        targetResult: ans?.target_result ?? "",
        deadline: ans?.deadline ?? "2027-09-30",
        habitsActions: ans?.habits_actions ?? "",
        environment: ans?.environment ?? "",
        emotions: ans?.emotions ?? "",
        completedAt: ans?.completed_at ?? undefined,
        updatedAt: ans?.updated_at ?? new Date().toISOString(),
      },
      currentPrompt: latestImg?.prompt,
      analysisSummary: latestImg?.analysisSummary,
      negativeConstraints: latestImg?.negativeConstraints,
      images: imgs,
      activeImageId: latestImg?.id,
      createdAt: g.created_at,
      updatedAt: g.updated_at,
    };
  });

  const character: CharacterProfile = charRes.data
    ? {
        ageRange: charRes.data.age_range ?? DEFAULT_CHARACTER_PROFILE.ageRange,
        presentation: charRes.data.presentation ?? DEFAULT_CHARACTER_PROFILE.presentation,
        appearance: charRes.data.appearance ?? DEFAULT_CHARACTER_PROFILE.appearance,
        hairStyle: charRes.data.hair_style ?? DEFAULT_CHARACTER_PROFILE.hairStyle,
        build: charRes.data.build ?? DEFAULT_CHARACTER_PROFILE.build,
        styleAesthetic:
          charRes.data.style_aesthetic ?? DEFAULT_CHARACTER_PROFILE.styleAesthetic,
      }
    : DEFAULT_CHARACTER_PROFILE;

  return { goals, character };
}

export async function deleteGoalFromSupabase(userId: string, goalId: string) {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;
  await supabase.from("goals").delete().eq("id", goalId).eq("user_id", userId);
}
