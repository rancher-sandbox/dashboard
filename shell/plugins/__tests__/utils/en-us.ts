import { readFileSync } from 'fs';
import { resolve } from 'path';
import { load } from 'js-yaml';

/**
 * The shipped en-us translations, parsed. Jest cannot import YAML, so a spec that checks the text a user
 * gets mocks the import with this:
 *
 *   jest.mock('@shell/assets/translations/en-us.yaml', () => jest.requireActual('@shell/plugins/__tests__/utils/en-us').enUs);
 *
 * This is a file of its own because `./i18n` loads the i18n store, and the store imports the YAML. So a
 * mock that required `./i18n` would import the very YAML it replaces.
 */
export const enUs = load(readFileSync(resolve(__dirname, '../../../assets/translations/en-us.yaml'), 'utf8')) as Record<string, any>;
