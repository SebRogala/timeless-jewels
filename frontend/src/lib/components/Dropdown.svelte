<script lang="ts">
  import Select from 'svelte-select';
  import Icon from './Icon.svelte';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export let items: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export let value: any = undefined;
  export let id: string | undefined = undefined;
  export let placeholder = 'Please select';
  export let clearable = true;
  export let size: 'md' | 'sm' = 'md';

  let select: Select;
  export const handleClear = () => select.handleClear();
</script>

<div class="dropdown min-w-0" class:sm={size === 'sm'}>
  <Select bind:this={select} {items} bind:value {id} {placeholder} {clearable} showChevron on:change on:clear>
    <svelte:fragment slot="chevron-icon" let:listOpen>
      <Icon name={listOpen ? 'chevron-up' : 'chevron-down'} />
    </svelte:fragment>
    <svelte:fragment slot="clear-icon">
      <Icon name="x" />
    </svelte:fragment>
  </Select>
</div>
