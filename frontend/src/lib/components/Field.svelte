<script lang="ts">
  export let label: string;
  // The control's id; without one the label names a group of controls.
  export let id: string | undefined = undefined;
  // Label left, control right.
  export let inline = false;
</script>

<div class="flex min-w-0 {inline ? 'flex-row items-center gap-2' : 'flex-col gap-1'}">
  {#if id}
    <label class="text-xs text-neutral-400" class:flex-1={inline} for={id}>{label}</label>
  {:else}
    <span class="text-xs text-neutral-400" class:flex-1={inline}>{label}</span>
  {/if}
  <slot />
</div>
