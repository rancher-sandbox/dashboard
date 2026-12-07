import { shallowMount } from '@vue/test-utils';
import ProgressBarMulti from '@shell/components/ProgressBarMulti.vue';
import { t } from '@shell/plugins/__tests__/utils/i18n';

jest.mock('@shell/assets/translations/en-us.yaml', () => jest.requireActual('@shell/plugins/__tests__/utils/en-us').enUs);

describe('component: ProgressBarMulti', () => {
  const mountBar = (values: object[]) => shallowMount(ProgressBarMulti, {
    props:  { values },
    global: { mocks: { t }, directives: { 'trim-whitespace': (id: any) => id } },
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

  it('should have an empty aria label for no values', () => {
    expect(mountBar([]).attributes('aria-label')).toStrictEqual('');
  });
});
