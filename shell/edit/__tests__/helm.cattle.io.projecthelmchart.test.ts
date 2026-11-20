import ProjectHelmChart from '@shell/edit/helm.cattle.io.projecthelmchart.vue';

describe('view: helm.cattle.io.projecthelmchart', () => {
  const namespaceWithNullRelationships = { metadata: { relationships: null } };
  const namespaceWithConfigMap = { metadata: { relationships: [{ toType: 'configmap', toId: 'ns/questions' }] } };

  it.each([
    ['no config map id when the namespace has null relationships', namespaceWithNullRelationships, undefined],
    ['the config map id when the namespace has a config map relationship', namespaceWithConfigMap, 'ns/questions'],
  ])('should find %s', (_, namespace, expected) => {
    const id = (ProjectHelmChart as any).methods.getNamespaceConfigMapId.call({}, namespace);

    expect(id).toStrictEqual(expected);
  });

  it('should skip loading questions when the namespace has null relationships', async() => {
    const ctx = { selectedNamespaceQuestions: null, $store: { dispatch: jest.fn() } };

    await (ProjectHelmChart as any).watch.currentNamespace.call(ctx, namespaceWithNullRelationships);

    expect(ctx.selectedNamespaceQuestions).toBeNull();
  });

  it('should load questions from the config map of the namespace', async() => {
    const ctx = {
      selectedNamespaceQuestions: null,
      $store:                     { dispatch: jest.fn().mockResolvedValue({ data: { 'questions.yaml': 'questions:\n- variable: foo\n' } }) },
    };

    await (ProjectHelmChart as any).watch.currentNamespace.call(ctx, namespaceWithConfigMap);

    expect(ctx.selectedNamespaceQuestions).toStrictEqual([{ variable: 'foo' }]);
  });
});
