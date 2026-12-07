import ScalePoolDownDialog from '@shell/dialog/ScalePoolDownDialog.vue';

describe('component: ScalePoolDownDialog', () => {
  it('should translate the key name in the protip', () => {
    const t = (key: string, args?: { alternateLabel: string }) => `%${ key }%${ args ? ` ${ args.alternateLabel }` : '' }`;

    expect((ScalePoolDownDialog as any).computed.protip.call({ t })).toStrictEqual('%promptRemove.protip% %generic.keys.control%');
  });
});
