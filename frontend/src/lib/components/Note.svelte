<script lang="ts">
  export let tone: 'muted' | 'error' | 'heading' = 'muted';
</script>

{#if tone === 'heading'}
  <h2 class="mt-1 text-[15px] leading-[1.45] font-bold"><slot /></h2>
{:else}
  <p class="text-xs" class:text-neutral-400={tone === 'muted'} class:text-red-300={tone === 'error'}><slot /></p>
{/if}
