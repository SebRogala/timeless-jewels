<script lang="ts">
  export let tone: 'muted' | 'error' = 'muted';
</script>

<p class="text-xs" class:text-neutral-400={tone === 'muted'} class:text-red-300={tone === 'error'}><slot /></p>
