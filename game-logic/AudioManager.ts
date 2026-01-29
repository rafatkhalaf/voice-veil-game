import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export class AudioManager {
  private static instance: AudioManager;
  private soundEffects: Map<string, any> = new Map();
  private musicTracks: Map<string, any> = new Map();
  private currentMusic: any = null;
  private soundVolume: number = 1.0;
  private musicVolume: number = 0.7;
  private initialized: boolean = false;

  private constructor() {}

  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  async initialize() {
    if (this.initialized) return;
    
    try {
      // Enable playback in iOS silent mode
      await setAudioModeAsync({ 
        playsInSilentMode: true,
      });
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  }

  setSoundVolume(volume: number) {
    this.soundVolume = Math.max(0, Math.min(1, volume));
  }

  setMusicVolume(volume: number) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.currentMusic) {
      this.currentMusic.volume = this.musicVolume;
    }
  }

  async playSound(soundKey: string, source: any) {
    if (Platform.OS === 'web') return;
    
    try {
      const player = useAudioPlayer(source);
      player.volume = this.soundVolume;
      await player.play();
      
      // Store for potential cleanup
      this.soundEffects.set(soundKey, player);
      
      // Auto cleanup after playing
      setTimeout(() => {
        player.release();
        this.soundEffects.delete(soundKey);
      }, 5000);
    } catch (error) {
      console.error(`Failed to play sound ${soundKey}:`, error);
    }
  }

  async playMusic(musicKey: string, source: any, loop: boolean = true) {
    if (Platform.OS === 'web') return;
    
    try {
      // Stop current music if playing
      if (this.currentMusic) {
        await this.stopMusic();
      }

      const player = useAudioPlayer(source);
      player.volume = this.musicVolume;
      player.loop = loop;
      await player.play();
      
      this.currentMusic = player;
      this.musicTracks.set(musicKey, player);
    } catch (error) {
      console.error(`Failed to play music ${musicKey}:`, error);
    }
  }

  async stopMusic() {
    if (this.currentMusic) {
      try {
        await this.currentMusic.pause();
        this.currentMusic.release();
        this.currentMusic = null;
      } catch (error) {
        console.error('Failed to stop music:', error);
      }
    }
  }

  async pauseMusic() {
    if (this.currentMusic) {
      try {
        await this.currentMusic.pause();
      } catch (error) {
        console.error('Failed to pause music:', error);
      }
    }
  }

  async resumeMusic() {
    if (this.currentMusic) {
      try {
        await this.currentMusic.play();
      } catch (error) {
        console.error('Failed to resume music:', error);
      }
    }
  }

  triggerHaptic(type: 'light' | 'medium' | 'heavy' | 'success' | 'error') {
    if (Platform.OS === 'web') return;
    
    try {
      switch (type) {
        case 'light':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'medium':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'heavy':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          break;
        case 'success':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'error':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
      }
    } catch (error) {
      console.error('Failed to trigger haptic:', error);
    }
  }

  cleanup() {
    // Stop and release all sounds
    this.soundEffects.forEach(player => {
      try {
        player.release();
      } catch (error) {
        console.error('Failed to release sound:', error);
      }
    });
    this.soundEffects.clear();

    // Stop and release music
    if (this.currentMusic) {
      try {
        this.currentMusic.release();
      } catch (error) {
        console.error('Failed to release music:', error);
      }
      this.currentMusic = null;
    }

    this.musicTracks.forEach(player => {
      try {
        player.release();
      } catch (error) {
        console.error('Failed to release music track:', error);
      }
    });
    this.musicTracks.clear();
  }
}

export const audioManager = AudioManager.getInstance();
