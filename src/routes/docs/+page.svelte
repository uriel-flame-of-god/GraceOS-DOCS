<script lang="ts">
	import { navSections } from '$lib/nav';
</script>

<style>
	.doc-cat-link {
		display: block;
		padding: 0.2rem 0;
		font-size: 0.875rem;
		color: var(--c-blue);
		text-decoration: none;
		transition: color 0.15s;
	}
	.doc-cat-link:hover {
		color: var(--c-accent);
	}
</style>

<svelte:head>
	<title>Documentation — GraceOS</title>
</svelte:head>

# GraceOS Documentation

Welcome to the official documentation for **GraceOS** (Lumina Kernel) — a minimal 64-bit operating
system built from scratch for x86_64.

---

## Browse by Category

<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:1rem;margin-top:1.5rem;">
{#each navSections as section}
<div style="background:var(--c-bg-alt);border:1px solid var(--c-border);border-radius:10px;padding:1.1rem;">
	<div style="font-family:var(--font-heading);font-weight:600;font-size:0.85rem;letter-spacing:0.04em;color:var(--c-accent);text-transform:uppercase;margin-bottom:0.6rem;">{section.title}</div>
	<ul style="margin:0;padding:0;list-style:none;">
		{#each section.items as item}
		<li style="margin:0;padding:0;">
			<a href={item.href} class="doc-cat-link">{item.label}</a>
		</li>
		{/each}
	</ul>
</div>
{/each}
</div>

---

## Quick Links

- **[Overview](/docs/overview)** — What is GraceOS?
- **[Build Guide](/docs/build)** — Set up the toolchain and compile
- **[API Reference](/docs/api)** — Syscall interface and LibGrace API
- **[Kernel](/docs/kernel)** — Kernel subsystems deep dive
- **[LLM Runtime](/docs/llm)** — In-kernel GGUF inference engine
- **[Status](/docs/status)** — Feature implementation status
