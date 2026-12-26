import { z } from 'zod';

export interface EdgeRequestInfo {
  colo: string;
  country: string;
  city: string | null;
  rttMs: number | null;
  httpProtocol: string | null;
  tlsVersion: string | null;
}

/** What a request is about. Stored in the `discipline` column, which older rows fill with an engineering field. */
export const INQUIRY_TYPES = ['collaboration', 'project', 'consulting', 'sponsorship', 'cv_request'] as const;
export type InquiryType = (typeof INQUIRY_TYPES)[number];
/** Where the sender is: the Middle East and North Africa, or anywhere else. Stored in the `corridor` column. */
export const REGIONS = ['MENA_TO_NA', 'NA_TO_GLOBAL'] as const;
export type Region = (typeof REGIONS)[number];
export const VITAL_METRICS = ['LCP', 'INP', 'CLS', 'TTFB', 'FCP'] as const;

export const intakeSchema = z.object({
  // A GitHub, LinkedIn or X username: letters, digits, dots, underscores and hyphens.
  handle: z
    .string()
    .trim()
    .transform((s) => s.replace(/^@/, '').toLowerCase())
    .pipe(z.string().regex(/^[a-z0-9_][a-z0-9._-]{0,38}$/, 'Invalid username')),
  email: z.string().trim().toLowerCase().email().max(254),
  discipline: z.enum(INQUIRY_TYPES),
  corridor: z.enum(REGIONS),
  turnstileToken: z.string().min(1).max(2048),
  website: z.string().max(256).optional(), // honeypot: any value → silent fake success in the route
});
export type IntakeInput = z.input<typeof intakeSchema>;

export type IntakeResponse =
  | { ok: true; id: number | null; duplicate: boolean }
  /**
   * `captcha`: the visitor's check failed. `verification`: ours is broken, so nobody can pass. `unavailable`: the request
   * could not be saved.
   */
  | { ok: false; error: 'invalid' | 'rate_limited' | 'captcha' | 'verification' | 'unavailable'; message: string };

export interface TurnstileKeyResponse {
  /** Null when the form cannot verify anyone. The reason is only in the Worker's logs. */
  siteKey: string | null;
}

export const vitalsBatchSchema = z
  .array(
    z.object({
      name: z.enum(VITAL_METRICS),
      value: z.number().finite().nonnegative().max(120_000),
      rating: z.enum(['good', 'needs-improvement', 'poor']),
      path: z.string().max(64).regex(/^\/[\w\-/]*$/),
    }),
  )
  .min(1)
  .max(10);
export type VitalsBatch = z.infer<typeof vitalsBatchSchema>;

export interface VitalSummary {
  metric: (typeof VITAL_METRICS)[number];
  p75: number | null;
  samples: number;
}

export interface TelemetryResponse {
  edge: EdgeRequestInfo;
  vitals: VitalSummary[];
  windowDays: number;
}

export interface PublicMember {
  handle: string;
  displayName: string;
  location: string;
  hub: 'MENA' | 'NORTH_AMERICA';
  discipline: string;
  project: string;
  projectUrl: string | null;
}
