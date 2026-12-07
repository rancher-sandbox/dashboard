import PromptRemove from '@shell/components/PromptRemove.vue';

describe('component: PromptRemove', () => {
  it('should translate the key name in the protip', () => {
    const t = (key: string, args?: { alternateLabel: string }) => `%${ key }%${ args ? ` ${ args.alternateLabel }` : '' }`;

    expect((PromptRemove as any).computed.protip.call({ t, $store: { getters: { 'i18n/t': t } } })).toStrictEqual('%promptRemove.protip% %generic.keys.control%');
  });
});
