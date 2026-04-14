<script lang="ts">
	import { page } from '$app/stores';
	import Sidebar from '$lib/Sidebar.svelte';
	import ThemeToggle from '$lib/ThemeToggle.svelte';
	import { slugToLabel } from '$lib/nav';

	let { children } = $props();

	let sidebarOpen = $state(false);

	function openSidebar() {
		sidebarOpen = true;
	}
	function closeSidebar() {
		sidebarOpen = false;
	}

	let segments = $derived($page.url.pathname.split('/').filter(Boolean));
	let currentSlug = $derived(segments[segments.length - 1] ?? '');
	let currentLabel = $derived(slugToLabel[currentSlug] ?? currentSlug);
</script>

<svelte:head>
	<title>{currentLabel ? `${currentLabel} — GraceOS Docs` : 'GraceOS Docs'}</title>
</svelte:head>

<div class="docs-shell">
	<!-- Mobile overlay -->
	<button
		class="docs-overlay {sidebarOpen ? 'active' : ''}"
		onclick={closeSidebar}
		aria-label="Close navigation"
		style="border:none;cursor:pointer;padding:0;"
	></button>

	<!-- Sidebar -->
	<div class="docs-sidebar {sidebarOpen ? 'open' : ''}">
		<Sidebar onclose={closeSidebar} />
	</div>

	<!-- Main content -->
	<div class="docs-content-wrap">
		<!-- Top bar -->
		<header class="docs-topbar">
			<div class="docs-topbar-left">
				<!-- Hamburger (mobile only) -->
				<button
					class="icon-btn"
					onclick={openSidebar}
					aria-label="Open navigation"
					style="display:none;"
					id="hamburger-btn"
				>
					<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<line x1="3" y1="6" x2="21" y2="6"/>
						<line x1="3" y1="12" x2="21" y2="12"/>
						<line x1="3" y1="18" x2="21" y2="18"/>
					</svg>
				</button>

				<!-- Breadcrumb -->
				<nav class="docs-breadcrumb" aria-label="breadcrumb">
					<a href="/">Home</a>
					<span class="docs-breadcrumb-sep">/</span>
					<a href="/docs/overview">Docs</a>
					{#if currentLabel && currentSlug !== 'overview'}
						<span class="docs-breadcrumb-sep">/</span>
						<span style="color:var(--c-text);">{currentLabel}</span>
					{/if}
				</nav>
			</div>

			<div class="docs-topbar-right">
				<ThemeToggle />
				<a
					href="/"
					class="icon-btn"
					aria-label="Home"
					title="Home"
					style="text-decoration:none;"
				>
					<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
						<polyline points="9 22 9 12 15 12 15 22"/>
					</svg>
				</a>
			</div>
		</header>

		<!-- Article content -->
		<main class="docs-main">
			<article class="prose">
				{@render children()}
			</article>
		</main>
	</div>
</div>

<style>
	/* Show hamburger on mobile */
	@media (max-width: 1023px) {
		:global(#hamburger-btn) {
			display: inline-flex !important;
		}
	}
</style>
