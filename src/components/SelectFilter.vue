<script setup>
import { toRefs } from 'vue';

const props = defineProps({
  optionProps: Object,

  action: {
    type: Function,
    default: null,
  },
   required: {
    type: Boolean,
    default: true,
  },
  design: {
    type: String,
    default: 'col-xs-12 col-md-12 q-px-sm',
  },
  icon: {
    type: String,
    default: 'checklist',
  },
  single: {
    type: Boolean,
    default: true,
  },
  mapping: {
    type: Boolean,
    default: true,
  },
  showicon: {
    type: Boolean,
    default: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const { label, options, optionClone, optionLabel, optionValue, model, key } =
  toRefs(props.optionProps || {});

const filterFn = (val, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    options.value = optionClone.value.filter(
      (v) => v[optionLabel.value].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const setModel = (val) => {
  model.value[key] = val;
};
</script>
<template>
  <q-select
  v-if="required == true"
    outlined

    :class="design"
    :options="options"
    :label="label"
    use-input
    hide-selected
    :map-options="mapping"
    fill-input
    input-debounce="0"
    v-model="model[key]"
    :option-label="optionLabel"
    :option-value="optionValue"
    :emit-value="single"
    @update:model-value="action"
    @filter="filterFn"
    @input-value="setModel"
    lazy-rules
    :loading="loading"
    :readonly="loading"
    :rules="[
      (val) =>
        (val !== null && val !== undefined && val !== '') ||
        `${label} is Required`,
    ]"
  >
    <template v-slot:prepend v-if="showicon">
      <q-icon :name="icon" />
    </template>

    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-grey"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>
 <q-select
 v-if="required ==false"
    outlined
    :class="design"
    :options="options"
    :label="label"
    use-input
    hide-selected
    :map-options="mapping"
    fill-input
    input-debounce="0"
    v-model="model[key]"
    :option-label="optionLabel"
    :option-value="optionValue"
    :emit-value="single"
    @update:model-value="action"
    @filter="filterFn"
    @input-value="setModel"

    :loading="loading"
    :readonly="loading"
  >
    <template v-slot:prepend v-if="showicon">
      <q-icon :name="icon" />
    </template>

    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-grey"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>

</template>
