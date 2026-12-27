# My Vision 2027 — Personal Goals & AI Vision Studio

A calm, minimalist personal goal-setting platform and AI vision-board studio built with **Next.js (App Router)**, **React**, **Tailwind CSS**, **Supabase (Auth + Postgres + Storage)**, and secure backend-only AI image generation (**Google Gemini Imagen** / **OpenAI Image API**).

## Intentional Workflow

Every goal strictly follows this sequence — never bulk-generating images all at once:

1. **Select Goals** (choose from 8 curated life areas or create custom goals, plus optional Character Consistency Profile)
2. **Guided Questions** (7 reflective questions asked one at a time in a conversational studio interface)
3. **Save Answers** (saved separately per goal in Local Studio Mode or Supabase Postgres)
4. **Create Detailed Prompt** (backend analyzes answers + enforces all 7 photorealism rules + character consistency)
5. **Review & Edit Prompt** (refine wording before generation)
6. **Generate One Image** (secure backend API call — one frame at a time)
7. **Review Image** (regenerate, download, or save to your Vision Board)
8. **Continue to Next Goal** (explicit confirmation before advancing)
9. **Vision Board Dashboard & Gallery** (progress tracking, target dates, daily motivation, pending vs completed filters, and exhibition gallery lightbox)

## Quick Start (Runs Immediately)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without environment keys, the app runs seamlessly in **Local Studio Mode** (persisting goals, answers, prompts, and progress in your browser) with **Studio Preview** frames.

## Connect Supabase Auth, Database & Storage

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the contents of [`supabase/schema.sql`](supabase/schema.sql).
   - Creates `profiles`, `character_profiles`, `goals`, `goal_answers`, `vision_images`, `goal_milestones`.
   - Enables Row Level Security (RLS) so each user can only access their own records.
   - Provisions a private `vision-images` storage bucket scoped to each user's folder.
3. Copy `.env.example` to `.env.local` and set:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

## Enable Live AI Image Generation (Backend-Only Secrets)

Add **either** (or both) in `.env.local` — keys are only read inside server-side Route Handlers (`src/app/api/*`) and never exposed to the browser:

```env
AI_IMAGE_PROVIDER=auto

# Option A: Google Gemini Imagen
GEMINI_API_KEY=your-gemini-api-key
GEMINI_IMAGE_MODEL=imagen-3.0-generate-002

# Option B: OpenAI Image API
OPENAI_API_KEY=your-openai-api-key
OPENAI_IMAGE_MODEL=gpt-image-1
```

Restart the dev server after updating `.env.local`.

## Architecture

- `src/app/api/status/route.ts` — capability detection (never exposes secrets)
- `src/app/api/analyze-prompt/route.ts` — analyzes 7 answers and composes/refines a grounded photorealistic prompt
- `src/app/api/generate-image/route.ts` — generates one image per request via Gemini Imagen or OpenAI (with Supabase Storage upload when signed in)
- `src/lib/prompt-builder.ts` — enforces character consistency lock and all 7 realism rules
- `src/lib/storage.ts` — dual-mode persistence layer (Local Studio Mode + Supabase Cloud sync)
- `src/components/*` — modular editorial UI views following the warm ivory, charcoal, and muted gold design system

## Deploy to Netlify

This project includes a ready-to-use [`netlify.toml`](netlify.toml) configured for Next.js 15 and server-side API routes via `@netlify/plugin-nextjs`.

### Option A: Deploy via GitHub + Netlify Dashboard (Recommended)
1. Push this folder to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: My Vision 2027"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. Sign in to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project** → select your repository.
3. Netlify reads `netlify.toml` automatically (`npm run build`, publish `.next`, Node 22, `@netlify/plugin-nextjs`).
4. (Optional) Add environment variables under **Site configuration → Environment variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `AI_IMAGE_PROVIDER` (`auto`, `gemini`, or `openai`)
   - `GEMINI_API_KEY` / `OPENAI_API_KEY` (keep server-side only — never prefix with `NEXT_PUBLIC_`)
5. Click **Deploy site**.

### Option B: Deploy via Netlify CLI
```bash
npx netlify-cli login
npx netlify-cli init
npx netlify-cli deploy --build --prod
```
