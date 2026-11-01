import { mount } from '@vue/test-utils';
import ButtonDropdown from '@shell/components/ButtonDropdown.vue';

describe('component: ButtonDropdown', () => {
  describe('translating the vue-select spinner', () => {
    const spinnerText = (exists: boolean) => {
      const store = { getters: { 'i18n/t': (key: string) => `%${ key }%`, 'i18n/exists': () => exists } };

      return mount(ButtonDropdown, { global: { mocks: { $store: store }, provide: { store } } }).find('.vs__spinner').text();
    };

    it('should translate the spinner text', () => {
      expect(spinnerText(true)).toBe('%labeledSelect.loading%');
    });

    it('should keep the English spinner text when the running Rancher lacks the keys', () => {
      expect(spinnerText(false)).toBe('Loading...');
    });
  });
});
