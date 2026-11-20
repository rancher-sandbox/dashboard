import RollbackWorkloadDialog from '@shell/dialog/RollbackWorkloadDialog.vue';

describe('component: RollbackWorkloadDialog', () => {
  describe('fetch', () => {
    const fetchRevisions = async(revisions: any[]) => {
      const ctx = {
        revisionsType:       'apps.replicaset',
        workloadName:        'my-workload',
        workloadNamespace:   'default',
        errors:              [],
        revisions:           [],
        isCurrentRevision:   () => false,
        buildRevisionOption: (revision: any) => revision,
        $store:              { dispatch: jest.fn().mockResolvedValue(revisions) },
      };

      (RollbackWorkloadDialog as any).fetch.call(ctx);
      await new Promise((resolve) => setTimeout(resolve));

      return ctx;
    };

    it('should fetch revisions without error when a revision has null relationships', async() => {
      const ctx = await fetchRevisions([{ metadata: { relationships: null } }]);

      expect(ctx.errors).toStrictEqual([]);
    });

    it('should list a revision owned by the workload', async() => {
      const revision = { metadata: { relationships: [{ fromId: 'default/my-workload' }] } };
      const ctx = await fetchRevisions([revision]);

      expect(ctx.revisions).toStrictEqual([revision]);
    });
  });
});
