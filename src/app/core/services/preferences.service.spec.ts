import { FormBuilder } from '@angular/forms';
import { SettingsPage } from '../../pages/settings/settings.page';
import { PreferencesService } from './preferences.service';

describe('PreferencesService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('preserves the stored profile and never publishes a failed write', () => {
    const original = { name: 'Old', hapticsEnabled: false };
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(JSON.stringify(original));
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    const service = new PreferencesService();
    const names: string[] = [];
    service.preferences$.subscribe(profile => names.push(profile.name));
    expect(() => service.save({ ...original, name: 'New' })).toThrow();
    expect(names).toEqual(['Old']);
    set.mockImplementation(() => undefined);
    service.save({ ...original, name: ' New ' });
    expect(names).toEqual(['Old', 'New']);
    expect(set).toHaveBeenLastCalledWith('aldia.profile.v1', JSON.stringify({ ...original, name: 'New' }));
  });

  it('protects unreadable profiles and recovers after retry', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValueOnce('{').mockReturnValue('{"name":"Previous"}');
    const service = new PreferencesService();
    expect(service.readError).toBeTruthy();
    expect(() => service.save({ name: 'Test', hapticsEnabled: true })).toThrow();
    service.reload();
    expect(service.get().name).toBe('Previous');
    expect(service.readError).toBeFalsy();
  });

  it.each(['', '   '])('rejects blank profile input "%s"', async name => {
    const preferences = new PreferencesService();
    const save = vi.spyOn(preferences, 'save');
    const page = new SettingsPage(new FormBuilder(), preferences, { tasks$: undefined } as never,
      {} as never, {} as never);
    page.profileForm.controls.name.setValue(name);
    await page.saveProfile();
    expect(page.profileForm.invalid).toBe(true);
    expect(save).not.toHaveBeenCalled();
  });
});
