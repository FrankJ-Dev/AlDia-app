import { FormBuilder } from '@angular/forms';
import { TaskFormPage } from './task-form.page';

describe('Task form navigation', () => {
  it.each([
    ['home', '/tabs/home'], ['tasks', '/tabs/tasks'], [null, '/tabs/tasks'], ['https://example.org', '/tabs/tasks'],
  ])('returns to a safe destination for %s', async (origin, destination) => {
    for (const id of [null, '123']) {
      const navigate = vi.fn();
      const route = { snapshot: { paramMap: { get: () => id }, queryParamMap: { get: () => origin } } };
      const tasks = { getById: async () => ({ title: 'Test', category: 'Personal', priority: 'low' }),
        create: vi.fn(), update: vi.fn() };
      const toast = { create: async () => ({ present: vi.fn() }) };
      const page = new TaskFormPage(new FormBuilder(), route as never, { navigate } as never,
        tasks as never, toast as never);
      await page.ngOnInit();
      page.form.controls.title.setValue('Test');
      await page.save();
      expect(id ? tasks.update : tasks.create).toHaveBeenCalledOnce();
      expect(navigate).toHaveBeenCalledWith([destination]);
      navigate.mockClear();
      page.cancel();
      expect(navigate).toHaveBeenCalledWith([destination]);
    }
  });
});
