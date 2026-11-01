// vue-select builds each deselect button's title from this prefix and the option's label.
const DESELECT_PREFIX = 'Deselect ';

export default {
  mounted() {
    this.translateVueSelect();
  },

  updated() {
    this.translateVueSelect();
  },

  computed: {
    // The select wrappers render this in vue-select's spinner slot.
    vueSelectLoadingText() {
      return this.vueSelectTranslator()?.('labeledSelect.loading') ?? 'Loading...';
    },
  },

  methods: {
    // Returns the store's translate function, or undefined to keep vue-select's English.
    // A newer @rancher/shell can run inside an older Rancher that lacks these keys.
    vueSelectTranslator() {
      const exists = this.$store?.getters?.['i18n/exists'];
      const t = this.$store?.getters?.['i18n/t'];

      if (typeof exists !== 'function' || typeof t !== 'function' || !exists('labeledSelect.searchOption')) {
        return undefined;
      }

      return t;
    },

    // vue-select doesn't have a prop or a slot for the toggle's aria label or the clear button's label.
    // Its deselect buttons are inside the selected-option-container slot, but filling that slot means
    // rendering each selected option here. So replace all three labels in the rendered DOM.
    translateVueSelect() {
      const t = this.vueSelectTranslator();

      // A component with several root nodes has a text node as $el.
      if (!t || !(this.$el instanceof Element)) {
        return;
      }

      const setLabel = (el, label) => {
        el.title = label;
        el.setAttribute('aria-label', label);
      };

      this.$el.querySelector('.vs__dropdown-toggle')?.setAttribute('aria-label', t('labeledSelect.searchOption'));

      this.$el.querySelectorAll('.vs__clear').forEach((el) => setLabel(el, t('labeledSelect.clearSelected')));

      // Keep the option label, because vue-select doesn't reset the title once it's translated.
      this.$el.querySelectorAll('.vs__deselect').forEach((el) => {
        if (el.title.startsWith(DESELECT_PREFIX)) {
          el.dataset.option = el.title.slice(DESELECT_PREFIX.length);
        }
        if (el.dataset.option !== undefined) {
          setLabel(el, t('labeledSelect.deselect', { option: el.dataset.option }));
        }
      });
    },

    mappedKeys(map, vm) {
      // Defaults found at - https://github.com/sagalbot/vue-select/blob/master/src/components/Select.vue#L947
      const out = { ...map };

      // tab
      (out[9] = (e) => {
        // user esc'd
        if (!vm.open) {
          return;
        }

        e.preventDefault();
      });

      // escape
      (out[27] = (e) => {
        e.preventDefault();
        e.stopPropagation();

        this.isOpen = false;
        vm.open = false;

        if (!this.keepSearchOnBlur) {
          vm.search = '';
        }

        this.$refs.select.focus();

        return false;
      });

      // enter
      (out[13] = (e, opt) => {
        if (!vm.open) {
          vm.open = true;

          return;
        }

        // if the index of the option is -1
        // it means are pressing enter on an invalid option
        // we should exit
        if (vm.typeAheadPointer === -1) {
          return;
        }

        let option = vm.filteredOptions[vm.typeAheadPointer];

        if (option && typeof vm.selectable === 'function' && !vm.selectable(option)) {
          return;
        }

        vm.$emit('option:selecting', option);

        if (!vm.isOptionSelected(option)) {
          if (vm.taggable && !vm.optionExists(option)) {
            vm.$emit('option:created', option);
          }
          if (vm.multiple) {
            option = vm.selectedValue.concat(option);
          }
          vm.updateValue(option);
          vm.$emit('option:selected', option);

          if (vm.closeOnSelect) {
            // this ties in to the Select component implementation
            // so that the enter key handler doesn't open the dropdown again
            vm.open = false;
            vm.typeAheadPointer = -1;
          }

          if (vm.clearSearchOnSelect) {
            vm.search = '';
          }
        }
      });

      //  up.prevent
      (out[38] = (e) => {
        e.preventDefault();

        if (!vm.open) {
          vm.open = true;
        }

        return vm.typeAheadUp();
      });

      //  down.prevent
      (out[40] = (e) => {
        e.preventDefault();

        if (!vm.open) {
          vm.open = true;
        }

        return vm.typeAheadDown();
      });

      return out;
    },
  }
};
