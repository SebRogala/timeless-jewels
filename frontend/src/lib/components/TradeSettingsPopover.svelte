<script lang="ts">
  import type { TradeStatus } from '../trade';
  import { tradeStatuses } from '../trade';
  import Dropdown from './Dropdown.svelte';
  import Field from './Field.svelte';
  import SegmentedControl from './SegmentedControl.svelte';

  type Option = { value: string; label: string };

  export let leagues: Option[];
  export let league: Option | undefined;
  export let platforms: Option[];
  export let platform: Option;
  export let tradeStatus: TradeStatus;
</script>

<div
  class="flex flex-col gap-2 p-2 bg-neutral-900 border border-neutral-600 rounded shadow-xl"
  role="dialog"
  aria-label="Trade settings">
  <Field label="League" id="trade-league">
    <Dropdown id="trade-league" items={leagues} bind:value={league} clearable={false} />
  </Field>
  <Field label="Platform">
    <SegmentedControl
      full
      label="Platform"
      options={platforms}
      value={platform.value}
      on:change={(e) => (platform = platforms.find((p) => p.value === e.detail) ?? platform)} />
  </Field>
  <Field label="Trade status" id="trade-status">
    <Dropdown
      id="trade-status"
      items={[...tradeStatuses]}
      value={tradeStatuses.find((s) => s.value === tradeStatus)}
      clearable={false}
      on:change={(e) => (tradeStatus = e.detail.value)} />
  </Field>
</div>
