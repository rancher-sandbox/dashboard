import fs from 'fs';
import path from 'path';
import jsyaml from 'js-yaml';
import { CPU, MGMT_CLUSTER_KUBE_VERSION, MGMT_CLUSTER_PROVIDER, RAM } from '@shell/config/table-headers';

describe('table headers', () => {
  const { tableHeaders, landing } = jsyaml.load(fs.readFileSync(path.resolve(__dirname, '../../assets/translations/en-us.yaml'), 'utf8')) as { tableHeaders: Record<string, string>, landing: { clusters: Record<string, string> } };

  // The Nodes list only shows what the node uses, so its columns say so, in the words of the node detail and cluster dashboard cards
  it.each([
    ['CPU', CPU, 'CPU Used'],
    ['RAM', RAM, 'Memory Used'],
  ])('should name the %s column after what the node uses', (_, header, label) => {
    expect(tableHeaders[header.labelKey.replace('tableHeaders.', '')]).toStrictEqual(label);
  });

  it.each([
    ['provider', MGMT_CLUSTER_PROVIDER, 'Distro'],
    ['Kubernetes version', MGMT_CLUSTER_KUBE_VERSION, 'Architecture'],
  ])('should find the sub-label of the cluster %s column in en-us', (_, header: { subLabelKey?: string }, subLabel) => {
    expect(landing.clusters[(header.subLabelKey || '').replace('landing.clusters.', '')]).toStrictEqual(subLabel);
  });
});
