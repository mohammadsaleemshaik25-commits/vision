import { GoalCategory, MetricDirection } from "@/types/vision";

export interface MetricTemplate {
  name: string;
  unit: string;
  direction: MetricDirection;
  placeholderTarget: string;
}

export const GOAL_METRIC_TEMPLATES: Record<GoalCategory, MetricTemplate[]> = {
  fitness: [
    { name: "Body Weight", unit: "kg", direction: "lower_better", placeholderTarget: "72" },
    { name: "Workout Consistency", unit: "sessions", direction: "higher_better", placeholderTarget: "4" },
    { name: "Body Measurement (Waist)", unit: "cm", direction: "lower_better", placeholderTarget: "80" },
    { name: "Strength Progression", unit: "kg", direction: "higher_better", placeholderTarget: "85" },
  ],
  career: [
    { name: "Skills Learned", unit: "skills", direction: "higher_better", placeholderTarget: "6" },
    { name: "Projects Completed", unit: "projects", direction: "higher_better", placeholderTarget: "4" },
    { name: "Learning Hours", unit: "hrs", direction: "higher_better", placeholderTarget: "10" },
    { name: "Certifications Achieved", unit: "certs", direction: "higher_better", placeholderTarget: "2" },
  ],
  education: [
    { name: "Study Hours", unit: "hrs", direction: "higher_better", placeholderTarget: "15" },
    { name: "Topics Completed", unit: "topics", direction: "higher_better", placeholderTarget: "24" },
    { name: "Exam Performance", unit: "%", direction: "higher_better", placeholderTarget: "90" },
    { name: "Weekly Study Consistency", unit: "days", direction: "higher_better", placeholderTarget: "5" },
  ],
  finance: [
    { name: "Monthly Savings", unit: "USD", direction: "higher_better", placeholderTarget: "1200" },
    { name: "Emergency Fund Progress", unit: "%", direction: "higher_better", placeholderTarget: "100" },
    { name: "Debt Reduced", unit: "USD", direction: "higher_better", placeholderTarget: "5000" },
    { name: "Net Worth Check-in", unit: "USD", direction: "higher_better", placeholderTarget: "25000" },
  ],
  "personal-dev": [
    { name: "Books Completed", unit: "books", direction: "higher_better", placeholderTarget: "12" },
    { name: "Communication Practice", unit: "sessions", direction: "higher_better", placeholderTarget: "20" },
    { name: "Daily Habits Completed", unit: "days", direction: "higher_better", placeholderTarget: "25" },
    { name: "Confidence Self-Assessment", unit: "/10", direction: "higher_better", placeholderTarget: "8" },
  ],
  communication: [
    { name: "Speaking Practice Sessions", unit: "sessions", direction: "higher_better", placeholderTarget: "16" },
    { name: "Confidence Self-Assessment", unit: "/10", direction: "higher_better", placeholderTarget: "8" },
    { name: "Active Listening Check-ins", unit: "days", direction: "higher_better", placeholderTarget: "20" },
  ],
  lifestyle: [
    { name: "Restorative Mornings", unit: "days", direction: "higher_better", placeholderTarget: "20" },
    { name: "Environment Satisfaction", unit: "/10", direction: "higher_better", placeholderTarget: "9" },
    { name: "Declutter & Design Sessions", unit: "sessions", direction: "higher_better", placeholderTarget: "8" },
  ],
  travel: [
    { name: "Travel Fund Saved", unit: "USD", direction: "higher_better", placeholderTarget: "3500" },
    { name: "Trips Planned / Taken", unit: "trips", direction: "higher_better", placeholderTarget: "2" },
    { name: "Language / Culture Practice", unit: "hrs", direction: "higher_better", placeholderTarget: "20" },
  ],
  custom: [
    { name: "Focused Hours", unit: "hrs", direction: "higher_better", placeholderTarget: "10" },
    { name: "Milestone Progress", unit: "%", direction: "higher_better", placeholderTarget: "100" },
  ],
};

export const CATEGORY_LABELS: Record<GoalCategory, string> = {
  fitness: "Fitness",
  career: "Career",
  education: "Education",
  finance: "Finance",
  "personal-dev": "Personal Dev",
  communication: "Communication",
  lifestyle: "Lifestyle",
  travel: "Travel",
  custom: "Custom",
};
