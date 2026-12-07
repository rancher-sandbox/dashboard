import { stringFor } from '@shell/plugins/i18n';
import { getters, state } from '@shell/store/i18n';

const store = { getters: { 'i18n/t': getters.t({ ...state(), selected: 'en-us' }) } };

/**
 * The app's `t`, escaping included, reading the shipped en-us translations. A spec that checks the text a
 * user sees through this `t` fails on a wrong key or a broken ICU message. A mocked `t` lets both pass.
 * Mock the YAML import with `./en-us` as well, because the i18n store imports that YAML.
 */
export function t(key: string, args?: object, raw?: boolean): string {
  return stringFor(store as any, key, args as any, raw);
}
