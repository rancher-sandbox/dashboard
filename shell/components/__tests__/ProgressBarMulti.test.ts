import { shallowMount } from '@vue/test-utils';
import ProgressBarMulti from '@shell/components/ProgressBarMulti.vue';
import { t } from '@shell/plugins/__tests__/utils/i18n';

jest.mock('@shell/assets/translations/en-us.yaml', () => jest.requireActual('@shell/plugins/__tests__/utils/en-us').enUs);

describe('component: ProgressBarMulti', () => {
  const mountBar = (values: object[]) => shallowMount(ProgressBarMulti, {
    props:  { values },
    global: {
      mocks:      { t, $store: { getters: { 'i18n/exists': () => true } } },
      directives: { 'trim-whitespace': (id: any) => id },
    },
  });

  it.each([
    [1, '1 item Fish & Chips'],
    [2, '2 items Fish & Chips'],
    [1234, '1,234 items Fish & Chips'],
  ])('should build the unescaped aria label for a count of %d', (value, expected) => {
    const wrapper = mountBar([{ value, label: 'Fish & Chips' }]);

    expect(wrapper.attributes('aria-label')).toStrictEqual(expected);
  });

  it('should separate the aria label entries of several values', () => {
    const wrapper = mountBar([{ value: 3, label: 'Running' }, { value: 1, label: 'Error' }]);

    expect(wrapper.attributes('aria-label')).toStrictEqual('3 items Running, 1 item Error');
  });

  it('should build the aria label in English when the host lacks its translation', () => {
    const wrapper = shallowMount(ProgressBarMulti, {
      props:  { values: [{ value: 1, label: 'Running' }, { value: 1234, label: 'Error' }] },
      global: {
        mocks: {
          t:      (key: string) => `%${ key }%`,
          $store: { getters: { 'i18n/exists': () => false } },
        },
        directives: { 'trim-whitespace': (id: any) => id },
      },
    });

    expect(wrapper.attributes('aria-label')).toStrictEqual('1 item Running, 1,234 items Error');
  });

  it('should build the English aria label for a missing value when the host lacks its translation', () => {
    const wrapper = shallowMount(ProgressBarMulti, {
      props:  { values: [{ value: undefined, label: 'Running' }] },
      global: {
        mocks: {
          t:      (key: string) => `%${ key }%`,
          $store: { getters: { 'i18n/exists': () => false } },
        },
        directives: { 'trim-whitespace': (id: any) => id },
      },
    });

    expect(wrapper.attributes('aria-label')).toStrictEqual('NaN items Running');
  });

  it('should have an empty aria label for no values', () => {
    expect(mountBar([]).attributes('aria-label')).toStrictEqual('');
  });
});
