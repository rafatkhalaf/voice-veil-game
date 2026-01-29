import { Audio } from 'expo-av';
import { VoiceData, LightCircle, Position } from '@/types/game.types';
import { DEFAULT_GAME_CONFIG } from '@/constants/GameConfig';

export class VoiceProcessor {
  private recording: Audio.Recording | null = null;
  private isRecording: boolean = false;
  private currentVolume: number = 0;
  private sensitivity: number = 1.0;
  private onVolumeChange?: (volume: number) => void;

  constructor(sensitivity: number = 1.0) {
    this.sensitivity = sensitivity;
  }

  async startRecording(onVolumeChange?: (volume: number) => void) {
    try {
      // Request permissions
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        console.error('Microphone permission not granted');
        return false;
      }

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Create recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      this.recording = recording;
      this.isRecording = true;
      this.onVolumeChange = onVolumeChange;

      // Start monitoring volume
      this.monitorVolume();

      return true;
    } catch (error) {
      console.error('Failed to start recording:', error);
      return false;
    }
  }

  async stopRecording() {
    if (!this.recording) return;

    try {
      await this.recording.stopAndUnloadAsync();
      this.recording = null;
      this.isRecording = false;
      this.currentVolume = 0;
    } catch (error) {
      console.error('Failed to stop recording:', error);
    }
  }

  private async monitorVolume() {
    if (!this.recording || !this.isRecording) return;

    try {
      const status = await this.recording.getStatusAsync();
      if (status.isRecording && status.metering !== undefined) {
        // Convert metering to 0-100 scale
        // Metering is typically in dB (-160 to 0)
        const db = status.metering;
        const normalized = Math.max(0, Math.min(100, ((db + 160) / 160) * 100));
        this.currentVolume = normalized * this.sensitivity;

        if (this.onVolumeChange) {
          this.onVolumeChange(this.currentVolume);
        }
      }

      // Continue monitoring
      if (this.isRecording) {
        setTimeout(() => this.monitorVolume(), 100);
      }
    } catch (error) {
      console.error('Failed to monitor volume:', error);
    }
  }

  getCurrentVolume(): number {
    return this.currentVolume;
  }

  setSensitivity(sensitivity: number) {
    this.sensitivity = Math.max(0.1, Math.min(2.0, sensitivity));
  }

  getVoiceData(): VoiceData {
    return {
      volume: this.currentVolume,
      duration: 0,
      timestamp: Date.now(),
      isActive: this.isRecording,
    };
  }

  calculateLightRadius(volume: number): number {
    const config = DEFAULT_GAME_CONFIG;
    
    if (volume < config.voiceWhisperThreshold) {
      return config.lightRadiusWhisper;
    } else if (volume < config.voiceNormalThreshold) {
      // Linear interpolation between whisper and normal
      const t = (volume - config.voiceWhisperThreshold) / 
                (config.voiceNormalThreshold - config.voiceWhisperThreshold);
      return config.lightRadiusWhisper + 
             (config.lightRadiusNormal - config.lightRadiusWhisper) * t;
    } else if (volume < config.voiceLoudThreshold) {
      // Linear interpolation between normal and loud
      const t = (volume - config.voiceNormalThreshold) / 
                (config.voiceLoudThreshold - config.voiceNormalThreshold);
      return config.lightRadiusNormal + 
             (config.lightRadiusLoud - config.lightRadiusNormal) * t;
    } else {
      // Linear interpolation between loud and scream
      const t = Math.min(1, (volume - config.voiceLoudThreshold) / 
                (config.voiceScreamThreshold - config.voiceLoudThreshold));
      return config.lightRadiusLoud + 
             (config.lightRadiusScream - config.lightRadiusLoud) * t;
    }
  }

  calculateLightDuration(volume: number): number {
    const config = DEFAULT_GAME_CONFIG;
    const t = volume / 100;
    return config.lightDurationMin + 
           (config.lightDurationMax - config.lightDurationMin) * t;
  }

  createLightCircle(playerPosition: Position, volume: number): LightCircle {
    return {
      position: { ...playerPosition },
      radius: this.calculateLightRadius(volume),
      duration: this.calculateLightDuration(volume),
      intensity: Math.min(1, volume / 100),
      startTime: Date.now(),
    };
  }

  cleanup() {
    if (this.recording) {
      this.stopRecording();
    }
  }
}
