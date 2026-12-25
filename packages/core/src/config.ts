import { z } from 'zod';

const HEX_COLOR = z.string().regex(/^#[0-9a-fA-F]{6}$/);

/**
 * The single configuration schema for the whole app. The core consumes the data
 * fields; the desktop shell additionally consumes the UI/window fields. Keeping
 * one schema gives us one source of truth and one validation path.
 *
 * The official poll interval floor is 180s because the upstream endpoint is
 * aggressively rate-limited; the default leaves comfortable headroom.
 */
export const WIDGET_CONFIG_SCHEMA = z.object({
  // ── Data ─────────────────────────────────────────────────────────────────
  /**
   * Poll the official OAuth usage endpoint for plan limits — this drives the
   * 5-hour / weekly usage-% gauges. On by default: it works with zero setup
   * using the token Claude Code already stored (macOS Keychain or
   * `~/.claude/.credentials.json`). Turn it off in Settings to go 100% local.
   */
  enableOfficial: z.boolean().default(true),
  /** Milliseconds between official polls. Hard floor of 180s. */
  officialPollIntervalMs: z.number().int().min(180_000).max(3_600_000).default(300_000),
  /**
   * Longest a transcript change may wait before it is shown, while a session
   * keeps writing. Changes normally land ~200ms after the writer pauses.
   */
  localDebounceMs: z.number().int().min(200).max(10_000).default(1_000),
  /** Periodic full rescan to catch new projects / missed FS events. */
  fullRescanIntervalMs: z.number().int().min(10_000).max(3_600_000).default(120_000),
  /** Max number of recent sessions to surface. */
  recentSessionLimit: z.number().int().min(1).max(100).default(8),
  /** Sparkline / rolling-window span in hours. */
  historyWindowHours: z.number().int().min(1).max(168).default(24),
  /** Length of a usage "block" in hours (Claude's session window is ~5h). */
  blockHours: z.number().min(1).max(24).default(5),
  /** ISO 4217 currency code used for display. */
  currency: z.string().min(3).max(3).default('USD'),
  /** Override the `~/.claude` directory. null = auto-detect. */
  claudeDir: z.string().nullable().default(null),
  /** Path to a JSON pricing override file. null = bundled defaults. */
  pricingOverridePath: z.string().nullable().default(null),
  /** Daily spend budget in USD. null/0 = off. Drives the budget panel & alerts. */
  dailyBudgetUSD: z.number().min(0).nullable().default(null),
  /** Monthly spend budget in USD. null/0 = off. */
  monthlyBudgetUSD: z.number().min(0).nullable().default(null),
  /** Notify when a plan limit crosses a threshold (once per window, per threshold). */
  limitAlerts: z.boolean().default(true),
  /** Plan-limit alert thresholds, in percent used. Deduplicated and sorted on use. */
  limitAlertThresholds: z.array(z.number().int().min(10).max(100)).min(1).max(6).default([80, 95]),
  /**
   * A day before the weekly limit resets, say so if less than half of it is
   * used: there's a lot left to use before it goes. Once per week.
   */
  resetNudge: z.boolean().default(true),

  // ── UI / Window (consumed by the desktop shell) ───────────────────────────
  theme: z.enum(['system', 'dark', 'light']).default('system'),
  /** Dashboard window floats above others. Off: it's a normal window now. */
  alwaysOnTop: z.boolean().default(false),
  clickThrough: z.boolean().default(false),
  /** Show the floating pill (one line; click to expand). */
  compact: z.boolean().default(false),
  /**
   * Which limit the floating pill shows: the 5-hour one, the weekly one, or
   * whichever is more used. Falls back to the most-used limit when the chosen
   * one isn't reported.
   */
  pillLimit: z.enum(['fiveHour', 'weekly', 'highest']).default('fiveHour'),
  /** Show the floating bar: both limits and today, always on top. */
  miniBar: z.boolean().default(false),
  /**
   * macOS, notched MacBooks only: an orange line traces the camera notch, its
   * length the 5-hour limit. On by default; a no-op without a notch.
   */
  notchLine: z.boolean().default(true),
  /**
   * Hovering the notch drops a card with both limits. Off: nothing over the
   * notch takes the mouse, so another notch app gets the hover.
   */
  notchCard: z.boolean().default(true),
  /**
   * The notch line's colour at each level of the 5-hour limit: under 70%
   * (`ok`), 70–89% (`warn`), 90% and up (`bad`). `#rrggbb`.
   */
  notchColors: z
    .object({ ok: HEX_COLOR, warn: HEX_COLOR, bad: HEX_COLOR })
    .default({ ok: '#ff6b1f', warn: '#ffb224', bad: '#ff453a' }),
  opacity: z.number().min(0.3).max(1).default(1),
  showInTaskbar: z.boolean().default(true),
  launchOnLogin: z.boolean().default(false),

  /**
   * Ask GitHub Releases every few hours whether a newer claudget is out:
   * Windows and Linux then update themselves, macOS shows where to get it.
   */
  checkForUpdates: z.boolean().default(true),

  // ── Logging ───────────────────────────────────────────────────────────────
  logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
});

export type WidgetConfig = z.infer<typeof WIDGET_CONFIG_SCHEMA>;

export const DEFAULT_CONFIG: WidgetConfig = WIDGET_CONFIG_SCHEMA.parse({});

/**
 * Every field optional and with its default removed, for patches and for
 * salvaging a hand-edited file field by field. zod 4 applies a field's default
 * even inside `.partial()`, so `WIDGET_CONFIG_SCHEMA.partial()` turned a patch
 * of `{ compact: true }` into every default: saving one setting reset the rest.
 */
const PARTIAL_SCHEMA = z.object(
  Object.fromEntries(
    Object.entries(WIDGET_CONFIG_SCHEMA.shape).map(([key, field]) => [
      key,
      (field instanceof z.ZodDefault ? field.unwrap() : field).optional(),
    ]),
  ),
) as unknown as z.ZodType<Partial<WidgetConfig>>;
export type WidgetConfigPatch = Partial<WidgetConfig>;

/**
 * Validates arbitrary input into a complete config. Invalid individual fields
 * fall back to their default instead of throwing the whole config away, so a
 * single bad value in a hand-edited file can never brick the widget.
 */
export function resolveConfig(input?: unknown): WidgetConfig {
  if (input == null) return { ...DEFAULT_CONFIG };

  const whole = PARTIAL_SCHEMA.safeParse(input);
  if (whole.success) {
    return { ...DEFAULT_CONFIG, ...whole.data };
  }

  // Field-by-field salvage of whatever is valid.
  const obj = typeof input === 'object' && input !== null ? (input as Record<string, unknown>) : {};
  const salvaged: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const single = PARTIAL_SCHEMA.safeParse({ [key]: value });
    if (single.success) Object.assign(salvaged, single.data);
  }
  return { ...DEFAULT_CONFIG, ...salvaged };
}

/** Merges a validated patch over an existing config. */
export function mergeConfig(base: WidgetConfig, patch: unknown): WidgetConfig {
  const parsed = PARTIAL_SCHEMA.safeParse(patch);
  const safe = parsed.success ? parsed.data : {};
  return { ...base, ...safe };
}
