"use client";

import { useState } from "react";
import { Cloud, Download, HardDrive, ShieldCheck, Trash2, UserCheck } from "lucide-react";
import {
  CharacterProfile,
  StudioCapabilities,
  UserSession,
} from "@/types/vision";

interface SettingsPageProps {
  displayName: string;
  onUpdateDisplayName: (name: string) => void;
  character: CharacterProfile;
  onUpdateCharacter: (profile: CharacterProfile) => void;
  capabilities: StudioCapabilities;
  user: UserSession | null;
  onOpenAuth: () => void;
  onExportAll: () => void;
  onClearLocalData: () => void;
}

export function SettingsPage({
  displayName,
  onUpdateDisplayName,
  character,
  onUpdateCharacter,
  capabilities,
  user,
  onOpenAuth,
  onExportAll,
  onClearLocalData,
}: SettingsPageProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cyan">
          Preferences & Identity
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink-primary">
          Settings
        </h1>
      </div>

      <section className="dark-card p-6">
        <h2 className="font-display text-lg font-semibold text-ink-primary">
          Personal Profile
        </h2>
        <p className="mt-1 text-xs text-ink-secondary">
          Used for your Overview greeting and header profile badge.
        </p>
        <div className="mt-4 max-w-md">
          <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
            Preferred Name
          </label>
          <input
            type="text"
            className="input-dark"
            placeholder="e.g., Aarav"
            value={displayName}
            onChange={(e) => onUpdateDisplayName(e.target.value)}
          />
        </div>
      </section>

      <section className="dark-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cyan/15 text-brand-cyan ring-1 ring-brand-cyan/25">
            <UserCheck className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-primary">
              Visual Character Consistency
            </h2>
            <p className="text-xs text-ink-secondary">
              Woven into every AI Vision Studio prompt so all generated images share a consistent appearance.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Age Range
            </label>
            <input
              className="input-dark"
              value={character.ageRange}
              onChange={(e) =>
                onUpdateCharacter({ ...character, ageRange: e.target.value })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Appearance & Features
            </label>
            <input
              className="input-dark"
              value={character.appearance}
              onChange={(e) =>
                onUpdateCharacter({ ...character, appearance: e.target.value })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Hair & Grooming
            </label>
            <input
              className="input-dark"
              value={character.hairStyle}
              onChange={(e) =>
                onUpdateCharacter({ ...character, hairStyle: e.target.value })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Natural Build
            </label>
            <input
              className="input-dark"
              value={character.build}
              onChange={(e) =>
                onUpdateCharacter({ ...character, build: e.target.value })
              }
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Wardrobe Aesthetic
            </label>
            <input
              className="input-dark"
              value={character.styleAesthetic}
              onChange={(e) =>
                onUpdateCharacter({ ...character, styleAesthetic: e.target.value })
              }
            />
          </div>
        </div>
      </section>

      <section className="dark-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-primary">
              Cloud Database & AI API
            </h2>
            <p className="text-xs text-ink-secondary">
              Backend API keys remain securely inside `.env.local`.
            </p>
          </div>
          <button onClick={onOpenAuth} className="btn-secondary">
            {user?.mode === "supabase" ? "Manage Account" : "Configure / Sign In"}
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="dark-subcard flex items-start gap-3 p-4">
            {capabilities.supabaseConfigured ? (
              <Cloud className="mt-0.5 h-5 w-5 text-status-success" />
            ) : (
              <HardDrive className="mt-0.5 h-5 w-5 text-brand-cyan" />
            )}
            <div className="text-xs">
              <div className="font-semibold text-ink-primary">Storage Backend</div>
              <p className="mt-0.5 text-ink-secondary">
                {user?.mode === "supabase"
                  ? `Synced via Supabase Cloud (${user.email})`
                  : capabilities.supabaseConfigured
                  ? "Supabase configured — sign in to sync"
                  : "Local Studio Mode (add Supabase keys to enable cloud sync)"}
              </p>
            </div>
          </div>

          <div className="dark-subcard flex items-start gap-3 p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-brand-blue" />
            <div className="text-xs">
              <div className="font-semibold text-ink-primary">AI Image API</div>
              <p className="mt-0.5 text-ink-secondary">
                {capabilities.imageProvider === "demo"
                  ? "Studio Preview active (add GEMINI_API_KEY or OPENAI_API_KEY)"
                  : `Connected to ${capabilities.imageProvider.toUpperCase()} backend API`}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="dark-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink-primary">
            Data Backup & Privacy
          </h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Export all goals, metrics, historical entries, habits, journal entries, and achievements as JSON.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button onClick={onExportAll} className="btn-secondary">
            <Download className="h-4 w-4" />
            Export Full Backup
          </button>

          {confirmReset ? (
            <button
              onClick={() => {
                onClearLocalData();
                setConfirmReset(false);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-status-danger px-4 py-2.5 text-xs font-semibold text-white hover:brightness-110"
            >
              Confirm Clear Data
            </button>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-status-danger/40 bg-status-danger/10 px-4 py-2.5 text-xs font-medium text-status-danger hover:bg-status-danger/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Reset Local Data
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
