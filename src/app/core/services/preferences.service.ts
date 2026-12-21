import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

const PROFILE_KEY = 'aldia.profile.v1';

export interface UserPreferences {
  name: string;
  hapticsEnabled: boolean;
}

const DEFAULT_PREFERENCES: UserPreferences = { name: 'Franklin', hapticsEnabled: true };

@Injectable({ providedIn: 'root' })
export class PreferencesService {
  private readonly profile = new BehaviorSubject<UserPreferences>(DEFAULT_PREFERENCES);
  readonly preferences$ = this.profile.asObservable();
  readError = '';

  constructor() {
    this.reload();
  }

  get(): UserPreferences {
    return { ...this.profile.value };
  }

  reload(): void {
    try {
      const stored = localStorage.getItem(PROFILE_KEY);
      const value = stored === null ? {} : JSON.parse(stored);
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
      const profile = { ...DEFAULT_PREFERENCES, ...value };
      if (typeof profile.name !== 'string' || !profile.name.trim() ||
          typeof profile.hapticsEnabled !== 'boolean') throw new Error();
      this.readError = '';
      this.profile.next(profile);
    } catch {
      this.readError = 'No se pudo leer el perfil. Los datos guardados no se han modificado.';
    }
  }

  save(preferences: UserPreferences): void {
    if (this.readError) throw new Error(this.readError);
    const profile = { ...preferences, name: preferences.name.trim() };
    if (!profile.name || profile.name.length > 32) throw new Error('Escribe un nombre válido.');
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    this.profile.next(profile);
  }
}
