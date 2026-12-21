import * as Speech from 'expo-speech';

import type {
    VoiceSettings,
} from '@/types/voice';

export class VoiceCoach {

  private static instance: VoiceCoach;

  private lastEventKey = '';

  private generation = 0;

  private constructor() {}

  // SINGLETON INSTANCE

  public static getInstance(): VoiceCoach {

    if (!VoiceCoach.instance) {
      VoiceCoach.instance = new VoiceCoach();
    }

    return VoiceCoach.instance;
  }

  // SPEAK MESSAGE

  public async speak(
    message: string,
    settings: VoiceSettings,
    eventKey?: string
  ): Promise<void> {

    if (!settings.enabled || !message.trim()) {
      return;
    }

    if (
      eventKey &&
      this.lastEventKey === eventKey
    ) {
      return;
    }

    this.lastEventKey = eventKey ?? '';

    const request = ++this.generation;

    try {

      // Prevent overlapping or queued announcements.

      await Speech.stop();

      if (request !== this.generation) {
        return;
      }

      Speech.speak(message, {
        language: settings.language,
        rate: settings.rate,
        pitch: settings.pitch,
        volume: 1.0,

        onError: (error) => {
          console.warn(
            'PaceFold speech error:',
            error
          );
        },
      });

    } catch (error) {

      console.warn(
        'Voice coach unavailable:',
        error
      );
    }
  }

  // STOP CURRENT SPEECH

  public async stop(): Promise<void> {

    this.generation++;

    try {
      await Speech.stop();
    } catch {
      // Speech may be unavailable on some devices.
    }
  }

  // RESET EVENT TRACKING

  public reset(): void {

    this.lastEventKey = '';

    void this.stop();
  }

  // LANGUAGE HELPER

  public translate(
    settings: VoiceSettings,
    english: string,
    hindi: string
  ): string {

    return settings.language === 'hi-IN'
      ? hindi
      : english;
  }

  // TEST VOICE

  public async testVoice(
    settings: VoiceSettings
  ): Promise<void> {

    const message = this.translate(
      settings,

      'Hello! I am your PaceFold fitness coach. Let us achieve your fitness goals together.',

      'नमस्ते! मैं आपका पेसफोल्ड फिटनेस कोच हूँ। आइए मिलकर अपने फिटनेस लक्ष्य पूरे करें।'
    );

    await this.speak(
      message,
      {
        ...settings,
        enabled: true,
      }
    );
  }
}

export const voiceCoach =
  VoiceCoach.getInstance();