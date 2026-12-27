"use client";

import {
  LayoutDashboard,
  Target,
  Sparkles,
  BarChart3,
  BookOpen,
  Flame,
  Trophy,
  Images,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Cloud,
  HardDrive,
} from "lucide-react";
import { AppPage, StudioCapabilities, UserSession } from "@/types/vision";

interface CommandSidebarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onToggleMobile: (open: boolean) => void;
  goalsCount: number;
  imagesCount: number;
  achievementsCount: number;
  capabilities: StudioCapabilities;
  user: UserSession | null;
  onOpenAuth: () => void;
}

const NAV_GROUPS: Array<{
  label: string;
  items: Array<{
    id: AppPage;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }>;
}> = [
  {
    label: "Command Center",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "goals", label: "My Goals", icon: Target },
      { id: "analytics", label: "Progress Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Daily Practice",
    items: [
      { id: "habits", label: "Habit Tracker", icon: Flame },
      { id: "journal", label: "Daily Journal", icon: BookOpen },
      { id: "achievements", label: "Achievements", icon: Trophy },
    ],
  },
  {
    label: "Vision Studio",
    items: [
      { id: "studio", label: "AI Vision Studio", icon: Sparkles },
      { id: "gallery", label: "Vision Gallery", icon: Images },
    ],
  },
];

export function CommandSidebar({
  activePage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onToggleMobile,
  goalsCount,
  imagesCount,
  achievementsCount,
  capabilities,
  user,
  onOpenAuth,
}: CommandSidebarProps) {
  function getBadge(id: AppPage): number | null {
    if (id === "goals" && goalsCount > 0) return goalsCount;
    if (id === "gallery" && imagesCount > 0) return imagesCount;
    if (id === "achievements" && achievementsCount > 0) return achievementsCount;
    return null;
  }

  function renderNavContent(isMobileDrawer = false) {
    const narrow = collapsed && !isMobileDrawer;

    return (
      <div className="flex h-full flex-col justify-between bg-navy-800">
        <div>
          {/* Brand Logo */}
          <div
            className={`flex items-center border-b border-navy-600/80 px-4 py-4 ${
              narrow ? "justify-center" : "justify-between"
            }`}
          >
            <button
              onClick={() => {
                onNavigate("overview");
                onToggleMobile(false);
              }}
              className="flex items-center gap-3 text-left focus:outline-none"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-cyan text-white shadow-glowCyan">
                <Sparkles className="h-4 w-4" strokeWidth={2} />
              </span>
              {!narrow && (
                <div className="leading-none">
                  <div className="font-display text-base font-bold tracking-tight text-ink-primary">
                    My Vision <span className="text-brand-cyan">2027</span>
                  </div>
                  <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-ink-secondary">
                    Growth Command
                  </div>
                </div>
              )}
            </button>

            {isMobileDrawer ? (
              <button
                onClick={() => onToggleMobile(false)}
                className="rounded-lg p-1.5 text-ink-secondary hover:bg-navy-700 hover:text-ink-primary"
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              !narrow && (
                <button
                  onClick={onToggleCollapse}
                  className="rounded-lg p-1.5 text-ink-secondary transition-colors hover:bg-navy-700 hover:text-ink-primary"
                  title="Collapse sidebar"
                >
                  <PanelLeftClose className="h-4 w-4" strokeWidth={1.7} />
                </button>
              )
            )}
          </div>

          {narrow && !isMobileDrawer && (
            <div className="flex justify-center pt-3">
              <button
                onClick={onToggleCollapse}
                className="rounded-lg p-1.5 text-ink-secondary transition-colors hover:bg-navy-700 hover:text-ink-primary"
                title="Expand sidebar"
              >
                <PanelLeftOpen className="h-4 w-4" strokeWidth={1.7} />
              </button>
            </div>
          )}

          {/* Navigation Groups */}
          <nav className="space-y-5 px-3 py-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                {!narrow && (
                  <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                    {group.label}
                  </div>
                )}
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      activePage === item.id ||
                      (item.id === "goals" && activePage === "goal-detail");
                    const badge = getBadge(item.id);

                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          onNavigate(item.id);
                          onToggleMobile(false);
                        }}
                        title={narrow ? item.label : undefined}
                        className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200 ${
                          narrow ? "justify-center px-0" : "justify-between"
                        } ${
                          isActive
                            ? "bg-gradient-to-r from-brand-cyan/15 via-brand-blue/10 to-transparent font-medium text-ink-primary"
                            : "text-ink-secondary hover:bg-navy-700/75 hover:text-ink-primary"
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-cyan shadow-glowCyan" />
                        )}
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`h-4 w-4 shrink-0 transition-colors ${
                              isActive
                                ? "text-brand-cyan"
                                : "text-ink-muted group-hover:text-ink-primary"
                            }`}
                            strokeWidth={1.8}
                          />
                          {!narrow && <span className="truncate">{item.label}</span>}
                        </span>
                        {!narrow && badge !== null && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              isActive
                                ? "bg-brand-cyan/20 text-brand-cyan"
                                : "bg-navy-700 text-ink-secondary"
                            }`}
                          >
                            {badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Footer */}
        <div className="space-y-1.5 border-t border-navy-600/80 p-3">
          <button
            onClick={() => {
              onNavigate("settings");
              onToggleMobile(false);
            }}
            title={narrow ? "Settings" : undefined}
            className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
              narrow ? "justify-center px-0" : ""
            } ${
              activePage === "settings"
                ? "bg-brand-cyan/15 font-medium text-ink-primary"
                : "text-ink-secondary hover:bg-navy-700/75 hover:text-ink-primary"
            }`}
          >
            {activePage === "settings" && (
              <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-cyan shadow-glowCyan" />
            )}
            <Settings
              className={`h-4 w-4 shrink-0 ${
                activePage === "settings" ? "text-brand-cyan" : "text-ink-muted"
              }`}
              strokeWidth={1.8}
            />
            {!narrow && <span>Settings</span>}
          </button>

          <button
            onClick={onOpenAuth}
            title={narrow ? "Sync & Storage" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl border border-navy-600 bg-navy-750 px-3 py-2 text-xs transition-all hover:border-brand-cyan/50 ${
              narrow ? "justify-center px-0" : ""
            }`}
          >
            {user?.mode === "supabase" ? (
              <Cloud className="h-3.5 w-3.5 shrink-0 text-status-success" />
            ) : (
              <HardDrive className="h-3.5 w-3.5 shrink-0 text-brand-cyan" />
            )}
            {!narrow && (
              <span className="truncate text-ink-secondary">
                {user?.mode === "supabase"
                  ? "Supabase Cloud"
                  : capabilities.supabaseConfigured
                  ? "Sign in to Sync"
                  : "Local Studio Mode"}
              </span>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <aside
        className={`hidden shrink-0 border-r border-navy-600/80 bg-navy-800 transition-[width] duration-300 lg:sticky lg:top-0 lg:block lg:h-screen ${
          collapsed ? "w-[74px]" : "w-[256px]"
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Header */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-navy-600/80 bg-navy-800/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onToggleMobile(true)}
            className="rounded-xl border border-navy-600 bg-navy-750 p-2 text-ink-primary"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="font-display text-base font-bold text-ink-primary">
            My Vision <span className="text-brand-cyan">2027</span>
          </span>
        </div>

        <button
          onClick={() => onNavigate("studio")}
          className="btn-primary px-3.5 py-1.5 text-xs"
        >
          <Sparkles className="h-3 w-3" />
          Vision Studio
        </button>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm lg:hidden"
          onClick={() => onToggleMobile(false)}
        >
          <aside
            className="h-full w-[272px] max-w-[85vw] border-r border-navy-600 bg-navy-800 shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
