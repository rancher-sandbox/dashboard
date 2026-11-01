<script>
import { Banner } from '@components/Banner';
import Loading from '@shell/components/Loading';
import { mapGetters } from 'vuex';
import { hasLeader, leaderChanges, failedProposals } from '@shell/utils/grafana';
import { fetchMonitoringVersion } from '@shell/utils/monitoring';

export default {
  components: { Banner, Loading },
  async fetch() {
    const inStore = this.$store.getters['currentProduct'].inStore;
    const monitoringVersion = await fetchMonitoringVersion(this.$store, inStore);

    this.hasLeader = await hasLeader(monitoringVersion, this.$store.dispatch, this.currentCluster.id);
    this.leaderChanges = await leaderChanges(monitoringVersion, this.$store.dispatch, this.currentCluster.id);
    this.failedProposals = await failedProposals(monitoringVersion, this.$store.dispatch, this.currentCluster.id);
  },
  data() {
    return {
      hasLeader:       false,
      leaderChanges:   0,
      failedProposals: 0
    };
  },
  computed: {
    ...mapGetters(['currentCluster']),

    // Translated here, not in fetch, so the value follows a change of language
    hasLeaderText() {
      return this.hasLeader ? this.t('generic.yes', undefined, true) : this.t('generic.no', undefined, true);
    },
  }
};
</script>

<template>
  <Loading v-if="$fetchState.pending" />
  <Banner
    v-else
    class="banner"
    color="info"
  >
    <div class="datum">
      <label>{{ t('etcdInfoBanner.hasLeader', undefined, true) }}</label> {{ hasLeaderText }},
    </div>
    <div class="datum">
      <label>{{ t('etcdInfoBanner.leaderChanges') }}</label> {{ leaderChanges }},
    </div>
    <div class="datum">
      <label>{{ t('etcdInfoBanner.failedProposals') }}</label> {{ failedProposals }}
    </div>
  </Banner>
</template>

<style lang='scss' scoped>
    .banner {
        display: flex;
        justify-content: space-evenly;
        align-items: center;

        .datum {
            text-align: center;
            margin-right: 5px;
        }

        & :deep() label {
            color: var(--info);
        }
    }

</style>
