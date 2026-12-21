export type VoiceLanguage = 'en-IN' | 'hi-IN';

export interface VoiceSettings {
  enabled: boolean;
  language: VoiceLanguage;
  rate: number;
  pitch: number;
  announceReps: boolean;
  announceCountdown: boolean;
  motivationalMessages: boolean;
}

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  enabled: true,
  language: 'en-IN',
  rate: 1.0,
  pitch: 1.0,
  announceReps: true,
  announceCountdown: true,
  motivationalMessages: true,
};