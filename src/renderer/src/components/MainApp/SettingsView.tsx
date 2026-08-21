import React, { useState, useEffect } from 'react';
import { AppSettings, WidgetSize, ThemeId, SoundProfile } from '../../../../shared/types';
import { ThemeTokens, getTheme } from '../../theme';
import { audioService } from '../../services/audioService';
import {
  Palette,
  Volume2,
  Bell,
  Save,
  Check,
  RotateCcw,
  Sun,
  Moon,
  Sparkles,
  VolumeX,
  Play,
  Clock,
  Repeat,
} from 'lucide-react';
import { DaisyLogo } from '../Common/DaisyLogo';

interface SettingsViewProps {
  settings: AppSettings | null;
  onSaveSettings: (updates: Partial<AppSettings>) => Promise<void>;
  onRefreshData: () => void;
  activeTheme: ThemeTokens;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onRefreshData,
  activeTheme,
}) => {
  // Local editable state
  const [theme, setTheme] = useState<ThemeId>(settings?.theme || 'dark');
  const [notificationsEnabled, setNotificationsEnabled] = useState(settings?.notificationsEnabled ?? true);
  const [soundEnabled, setSoundEnabled] = useState(settings?.soundEnabled ?? true);
  const [soundProfile, setSoundProfile] = useState<SoundProfile>(settings?.soundProfile || 'chime');
  const [reminderIntervalMins, setReminderIntervalMins] = useState(settings?.reminderIntervalMinutes ?? 2);
  const [leadTime, setLeadTime] = useState(settings?.defaultReminderLeadTime ?? 10);
  const [repeatCount, setRepeatCount] = useState(settings?.defaultReminderRepeatCount ?? 3);
  const [isSavedToast, setIsSavedToast] = useState(false);

  useEffect(() => {
    if (settings) {
      setTheme(settings.theme || 'dark');
      setNotificationsEnabled(settings.notificationsEnabled ?? true);
      setSoundEnabled(settings.soundEnabled ?? true);
      setSoundProfile(settings.soundProfile || 'chime');
      setReminderIntervalMins(settings.reminderIntervalMinutes ?? 2);
      setLeadTime(settings.defaultReminderLeadTime ?? 10);
      setRepeatCount(settings.defaultReminderRepeatCount ?? 3);
    }
  }, [settings]);

  const handleInstantThemeSwitch = async (newTheme: ThemeId) => {
    setTheme(newTheme);
    await onSaveSettings({ theme: newTheme });
    onRefreshData();
  };

  const handleSave = async () => {
    await onSaveSettings({
      theme,
      notificationsEnabled,
      soundEnabled,
      soundProfile,
      reminderIntervalMinutes: reminderIntervalMins,
      defaultReminderLeadTime: leadTime,
      defaultReminderRepeatCount: repeatCount,
    });
    setIsSavedToast(true);
    setTimeout(() => setIsSavedToast(false), 3000);
    onRefreshData();
  };

  const handlePreviewSound = (profile: SoundProfile) => {
    audioService.playSound(profile);
  };

  return (
    <div className="space-y-6 pb-16 font-sans max-w-4xl">
      {/* 1. Header with Save Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded border"
              style={{
                backgroundColor: activeTheme.primaryContainer,
                color: activeTheme.onPrimaryContainer,
                borderColor: activeTheme.border,
              }}
            >
              Workspace Configuration
            </span>
          </div>
          <h1 className="font-headline font-extrabold text-2xl md:text-3xl mt-1 tracking-tight">
            Settings & Preferences
          </h1>
          <p className="text-xs font-semibold mt-1" style={{ color: activeTheme.textSecondary }}>
            Customize your visual theme, global reminder intervals, and notification alerts.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-5 py-2.5 rounded-xl border-2 font-bold text-xs flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer self-start sm:self-auto"
          style={{
            backgroundColor: activeTheme.primary,
            color: activeTheme.onPrimary,
            borderColor: activeTheme.border,
            boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
          }}
        >
          <Save className="w-4 h-4" />
          <span>Save Preferences</span>
        </button>
      </div>

      {/* Save Success Toast */}
      {isSavedToast && (
        <div
          className="p-3.5 rounded-xl border-2 font-bold text-xs flex items-center gap-2 animate-fade-in"
          style={{
            backgroundColor: activeTheme.secondaryContainer,
            color: activeTheme.onSecondaryContainer,
            borderColor: activeTheme.border,
          }}
        >
          <Check className="w-4 h-4 stroke-[3]" />
          <span>Preferences updated successfully!</span>
        </div>
      )}

      {/* 2. Appearance: Exactly 3 Themes (Light, Dark, Metallic Glass) */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4" style={{ color: activeTheme.primary }} />
          <h2 className="font-headline font-bold text-base">Appearance</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Light Theme Card */}
          <button
            type="button"
            onClick={() => handleInstantThemeSwitch('light')}
            className={`p-4 rounded-2xl border-2 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer ${
              activeTheme.id === 'light' ? 'scale-[1.02]' : 'hover:scale-[1.01]'
            }`}
            style={{
              backgroundColor: '#FFFFFF',
              borderColor: '#000000',
              color: '#131313',
              boxShadow: activeTheme.id === 'light' ? '4px 4px 0px 0px #000000' : 'none',
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sun className="w-5 h-5 text-amber-500" />
                <span className="font-headline font-bold text-sm">Light</span>
              </div>
              {activeTheme.id === 'light' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold border-2 border-black bg-[#ffd600] text-black">
                  ACTIVE
                </span>
              )}
            </div>
            <p className="text-xs font-semibold text-neutral-600">
              High-contrast crisp paper aesthetic with punchy yellow accents and clean black borders.
            </p>
          </button>

          {/* Dark Theme Card */}
          <button
            type="button"
            onClick={() => handleInstantThemeSwitch('dark')}
            className={`p-4 rounded-2xl border-2 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer ${
              activeTheme.id === 'dark' ? 'scale-[1.02]' : 'hover:scale-[1.01]'
            }`}
            style={{
              backgroundColor: '#131313',
              borderColor: '#ffffff',
              color: '#F9FAFB',
              boxShadow: activeTheme.id === 'dark' ? '4px 4px 0px 0px #ffffff' : 'none',
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Moon className="w-5 h-5 text-purple-300" />
                <span className="font-headline font-bold text-sm">Dark</span>
              </div>
              {activeTheme.id === 'dark' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold border-2 border-[#ffffff] bg-[#c9bfff] text-black">
                  ACTIVE
                </span>
              )}
            </div>
            <p className="text-xs font-semibold text-neutral-400">
              Deep obsidian background with electric purple highlights and sharp white outlines.
            </p>
          </button>

          {/* Metallic Professional Glass Card */}
          <button
            type="button"
            onClick={() => handleInstantThemeSwitch('metallic')}
            className={`p-4 rounded-2xl border-2 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer ${
              activeTheme.id === 'metallic' ? 'scale-[1.02]' : 'hover:scale-[1.01]'
            }`}
            style={{
              backgroundColor: '#161d2b',
              borderColor: '#475569',
              color: '#F8FAFC',
              boxShadow: activeTheme.id === 'metallic' ? '4px 4px 0px 0px #f59e0b' : 'none',
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span className="font-headline font-bold text-sm">Metallic Glass</span>
              </div>
              {activeTheme.id === 'metallic' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold border-2 border-[#f59e0b] bg-[#f59e0b] text-black">
                  ACTIVE
                </span>
              )}
            </div>
            <p className="text-xs font-semibold text-slate-400">
              Smoked titanium canvas with frosted glass panels, subtle chrome borders, and golden accents.
            </p>
          </button>
        </div>
      </section>

      {/* 3. Global Event Reminder & Notification Settings */}
      <section
        className="p-5 md:p-6 rounded-2xl border-2 space-y-5"
        style={{
          backgroundColor: activeTheme.surfaceContainerHigh,
          borderColor: activeTheme.border,
          boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
        }}
      >
        <div className="flex items-center justify-between pb-3 border-b-2" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4" style={{ color: activeTheme.primary }} />
            <h2 className="font-headline font-bold text-base">Event Reminders & Notifications</h2>
          </div>

          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <span>Enable Reminders</span>
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(e) => setNotificationsEnabled(e.target.checked)}
              className="w-4 h-4 rounded border-2 accent-purple-400 cursor-pointer"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Left Column: Global Interval & Defaults */}
          <div
            className="p-5 rounded-2xl border-2 space-y-4"
            style={{
              backgroundColor: activeTheme.surfaceContainer,
              borderColor: activeTheme.border,
            }}
          >
            <h3 className="font-headline font-bold text-sm pb-2 border-b-2" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
              Reminder Timing
            </h3>

            {/* Global Reminder Interval Setting */}
            <div className="space-y-1.5">
              <label className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <Repeat className="w-3.5 h-3.5 text-purple-400" />
                  <span>Global Reminder Interval</span>
                </span>
                <span
                  className="px-2.5 py-0.5 rounded border text-[11px]"
                  style={{
                    backgroundColor: activeTheme.primary,
                    color: activeTheme.onPrimary,
                    borderColor: activeTheme.border,
                  }}
                >
                  Every {reminderIntervalMins} min{reminderIntervalMins > 1 ? 's' : ''}
                </span>
              </label>
              <select
                value={reminderIntervalMins}
                onChange={(e) => setReminderIntervalMins(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2.5 rounded-xl border-2 font-bold text-xs outline-none cursor-pointer"
                style={{
                  backgroundColor: activeTheme.surfaceContainerLowest,
                  borderColor: activeTheme.border,
                }}
              >
                <option value="1">1 minute (Fast alerts)</option>
                <option value="2">2 minutes (Recommended)</option>
                <option value="3">3 minutes</option>
                <option value="5">5 minutes</option>
                <option value="10">10 minutes</option>
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
              </select>
              <p className="text-[11px] font-medium" style={{ color: activeTheme.textSecondary }}>
                Controls the global spacing between repeated alerts before scheduled events start.
              </p>
            </div>

            <div className="border-t pt-3 space-y-3" style={{ borderColor: activeTheme.outlineVariant + '30' }}>
              {/* Default Lead Time for New Events */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>Default First Reminder</span>
                  <span
                    className="px-2 py-0.5 rounded border text-[10px]"
                    style={{
                      backgroundColor: activeTheme.tertiaryContainer,
                      color: activeTheme.tertiary,
                      borderColor: activeTheme.border,
                    }}
                  >
                    {leadTime}m before
                  </span>
                </div>
                <select
                  value={leadTime}
                  onChange={(e) => setLeadTime(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2 rounded-xl border-2 font-semibold text-xs outline-none"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerLowest,
                    borderColor: activeTheme.border,
                  }}
                >
                  <option value="1">1 minute before</option>
                  <option value="5">5 minutes before</option>
                  <option value="10">10 minutes before</option>
                  <option value="15">15 minutes before</option>
                  <option value="30">30 minutes before</option>
                  <option value="60">1 hour before</option>
                </select>
              </div>

              {/* Default Alert Count for New Events */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>Default Number of Alerts</span>
                  <span
                    className="px-2 py-0.5 rounded border text-[10px]"
                    style={{
                      backgroundColor: activeTheme.secondaryContainer,
                      color: activeTheme.onSecondaryContainer,
                      borderColor: activeTheme.border,
                    }}
                  >
                    {repeatCount} alert{repeatCount > 1 ? 's' : ''}
                  </span>
                </div>
                <select
                  value={repeatCount}
                  onChange={(e) => setRepeatCount(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2 rounded-xl border-2 font-semibold text-xs outline-none"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerLowest,
                    borderColor: activeTheme.border,
                  }}
                >
                  <option value="1">1 alert only</option>
                  <option value="2">2 repeated alerts</option>
                  <option value="3">3 repeated alerts</option>
                  <option value="5">5 repeated alerts</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Column: Audio Profile Selector */}
          <div
            className="p-5 rounded-2xl border-2 space-y-4"
            style={{
              backgroundColor: activeTheme.surfaceContainer,
              borderColor: activeTheme.border,
            }}
          >
            <div className="flex items-center justify-between pb-2 border-b-2" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
              <h3 className="font-headline font-bold text-sm">Sound Profile</h3>
              <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                  className="accent-purple-400 cursor-pointer"
                />
                <span>Sound On</span>
              </label>
            </div>

            <div className="space-y-2.5">
              {[
                { id: 'chime', label: 'Digital Chime', desc: 'Harmonic two-tone chime' },
                { id: 'drop', label: 'Liquid Drop', desc: 'Resonant organic droplet' },
                { id: 'zap', label: 'Electric Zap', desc: 'Crisp energetic synth ping' },
              ].map((p) => {
                const isSelected = soundProfile === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSoundProfile(p.id as SoundProfile);
                      handlePreviewSound(p.id as SoundProfile);
                    }}
                    className={`flex items-center justify-between p-3 rounded-xl border-2 transition-all cursor-pointer ${isSelected ? 'scale-[1.01]' : 'hover:bg-surface-container-high'
                      }`}
                    style={{
                      backgroundColor: isSelected ? activeTheme.primaryContainer : activeTheme.surfaceContainerLowest,
                      color: isSelected ? activeTheme.onPrimaryContainer : activeTheme.textPrimary,
                      borderColor: activeTheme.border,
                      boxShadow: isSelected
                        ? activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000'
                        : 'none',
                    }}
                  >
                    <div>
                      <div className="font-headline font-bold text-xs">{p.label}</div>
                      <div className="text-[10px] mt-0.5" style={{ color: activeTheme.textSecondary }}>{p.desc}</div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSoundProfile(p.id as SoundProfile);
                        handlePreviewSound(p.id as SoundProfile);
                      }}
                      className="p-1.5 rounded-lg border hover:scale-110 active:scale-95 transition-all"
                      style={{ borderColor: activeTheme.border }}
                      title="Play sample"
                    >
                      <Play className="w-3 h-3 fill-current" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Desktop Companion Widget & Compact Mode */}
      <section
        className="p-5 md:p-6 rounded-2xl border-2 space-y-5"
        style={{
          backgroundColor: activeTheme.surfaceContainerHigh,
          borderColor: activeTheme.border,
          boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
        }}
      >
        <div className="flex items-center justify-between pb-3 border-b-2" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
          <div className="flex items-center gap-2">
            <DaisyLogo size={20} />
            <h2 className="font-headline font-bold text-base">Desktop Companion Widget</h2>
          </div>

          <button
            type="button"
            onClick={() => window.daisyAPI?.showWidget?.()}
            className="px-3.5 py-1.5 rounded-xl border-2 font-bold text-xs flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            style={{
              backgroundColor: activeTheme.primary,
              color: activeTheme.onPrimary,
              borderColor: activeTheme.border,
            }}
          >
            <span>Show Widget</span>
            <span>🌼</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className="p-4 rounded-xl border-2 space-y-2 flex flex-col justify-between"
            style={{
              backgroundColor: activeTheme.surfaceContainer,
              borderColor: activeTheme.border,
            }}
          >
            <div>
              <h3 className="font-headline font-bold text-xs">Full Widget Mode</h3>
              <p className="text-[11px] font-medium mt-1" style={{ color: activeTheme.textSecondary }}>
                Expanded view showing schedule, tasks, day navigation, and quick add buttons.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.daisyAPI?.showWidget?.()}
              className="w-full py-2 rounded-lg border-2 font-bold text-xs flex items-center justify-center gap-1.5 hover:scale-[1.01] active:scale-95 transition-all cursor-pointer mt-2"
              style={{
                backgroundColor: activeTheme.surfaceContainerLowest,
                borderColor: activeTheme.border,
              }}
            >
              <span>Restore Full Widget</span>
            </button>
          </div>

          <div
            className="p-4 rounded-xl border-2 space-y-2 flex flex-col justify-between"
            style={{
              backgroundColor: activeTheme.surfaceContainer,
              borderColor: activeTheme.border,
            }}
          >
            <div>
              <h3 className="font-headline font-bold text-xs">Compact Daisy Mode</h3>
              <p className="text-[11px] font-medium mt-1" style={{ color: activeTheme.textSecondary }}>
                Reduces to a tiny 48×48 floating Daisy logo button. Click to expand anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.daisyAPI?.setWidgetCompact?.(true)}
              className="w-full py-2 rounded-lg border-2 font-bold text-xs flex items-center justify-center gap-1.5 hover:scale-[1.01] active:scale-95 transition-all cursor-pointer mt-2"
              style={{
                backgroundColor: activeTheme.secondaryContainer,
                color: activeTheme.onSecondaryContainer,
                borderColor: activeTheme.border,
              }}
            >
              <span>Switch to Compact Daisy</span>
              <span>🌼</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
