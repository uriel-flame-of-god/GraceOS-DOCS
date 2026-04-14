<script lang="ts">
	import { page } from '$app/stores';
	import { navSections } from '$lib/nav';

	let { onclose }: { onclose?: () => void } = $props();

	function isActive(href: string) {
		return $page.url.pathname === href || $page.url.pathname.startsWith(href + '/');
	}
</script>

<aside class="docs-sidebar" id="docs-sidebar">
	<!-- Logo -->
	<a href="/" class="docs-sidebar-logo" style="text-decoration:none;">
		<div class="docs-sidebar-logo-mark">G</div>
		<div class="docs-sidebar-logo-text">
			GraceOS
			<span>Lumina Kernel Docs</span>
		</div>
	</a>

	<!-- Navigation -->
	<nav aria-label="Documentation navigation">
		{#each navSections as section}
			<div class="docs-nav-section">
				<div class="docs-nav-section-title">{section.title}</div>
				{#each section.items as item}
					<a
						href={item.href}
						class="docs-nav-link {isActive(item.href) ? 'active' : ''}"
						onclick={onclose}
					>
						{item.label}
					</a>
				{/each}
			</div>
		{/each}
	</nav>

	<div style="height: 2rem;"></div>
</aside>
