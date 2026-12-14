/** Shared IDs for input, vehicle dynamics and saved HUD choices. */
export const ASSIST_IDS = ['novice', 'casual', 'sport', 'simulation'] as const;
export type AssistLevel = (typeof ASSIST_IDS)[number];
export const ASSIST_DEFAULT: AssistLevel = 'novice';
