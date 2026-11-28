/**
 * Optional, toddler-friendly local browser voice narration (Web Speech API).
 * Speaks the displayed object/color/animal name softly after the primary SFX
 * transient so narration never competes with or overlaps the sound effect,
 * and cancels cleanly on rapid key presses, mute, or reset.
 */
class ToddlerVoiceNarrator {
  private pendingTimer: number | null = null;
  private enabled = true;
  private muted = false;
  private volume = 0.7;

  public setEnabled(nextEnabled: boolean): void {
    this.enabled = nextEnabled;
    if (!nextEnabled) {
      this.cancel();
    }
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (nextMuted) {
      this.cancel();
    }
  }

  public setVolume(nextVolume: number): void {
    this.volume = Math.min(1, Math.max(0, nextVolume));
  }

  public cancel(): void {
    if (this.pendingTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.pendingTimer);
      this.pendingTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speechSynthesis errors
      }
    }
  }

  public speakAfterDelay(text: string, delayMs = 460): void {
    this.cancel();
    if (!this.enabled || this.muted || this.volume <= 0.01) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    this.pendingTimer = window.setTimeout(() => {
      this.pendingTimer = null;
      if (!this.enabled || this.muted || this.volume <= 0.01) return;

      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 0.94;
        utterance.pitch = 1.14;
        utterance.volume = Math.min(0.85, Math.max(0.1, this.volume * 0.72));

        const voices = window.speechSynthesis.getVoices();
        const preferred =
          voices.find(
            (v) =>
              v.lang.startsWith('en') &&
              /natural|aria|jenny|samantha|google us english|zira/i.test(v.name)
          ) ?? voices.find((v) => v.lang.startsWith('en'));
        if (preferred) {
          utterance.voice = preferred;
        }

        window.speechSynthesis.speak(utterance);
      } catch {
        // Graceful no-op when speech synthesis is blocked or unavailable
      }
    }, delayMs);
  }
}

export const voiceNarrator = new ToddlerVoiceNarrator();
