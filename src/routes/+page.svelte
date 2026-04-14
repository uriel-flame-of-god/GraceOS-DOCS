<script lang="ts">
	import ThemeToggle from '$lib/ThemeToggle.svelte';
</script>

<style>
	.topnav-link {
		font-size: 0.85rem;
		color: rgba(237, 233, 254, 0.7);
		text-decoration: none;
		padding: 0.3rem 0.75rem;
		border-radius: 6px;
		border: 1px solid rgba(167, 139, 250, 0.2);
		transition: all 0.15s;
	}
	.topnav-link:hover {
		background: rgba(167, 139, 250, 0.1);
		color: rgba(237, 233, 254, 0.95);
	}
</style>

<svelte:head>
	<title>GraceOS — Lumina Kernel Documentation</title>
</svelte:head>

<div class="landing-hero">
	<!-- Top nav bar -->
	<div style="position:absolute;top:0;left:0;right:0;padding:1rem 1.5rem;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(167,139,250,0.1);">
		<div style="font-family:var(--font-heading);font-weight:700;font-size:1rem;color:#fff;">GraceOS</div>
		<div style="display:flex;align-items:center;gap:0.5rem;">
			<a href="/docs/overview" class="topnav-link">Docs</a>
			<ThemeToggle />
		</div>
	</div>

	<!-- Hero content -->
	<div style="position:relative;z-index:1;width:100%;max-width:900px;">
		<div class="landing-badge">
			<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><circle cx="5" cy="5" r="5"/></svg>
			v0.6.0 · Kernel v0.0.3-dev
		</div>

		<h1 class="landing-title">
			GraceOS
			<span class="landing-title-sub">Lumina Kernel Documentation</span>
		</h1>

		<p class="landing-desc">
			A minimal 64-bit operating system built on the Lumina Kernel — featuring preemptive
			multitasking, segment-based memory management, an in-kernel LLM runtime, and a full
			networking stack.
		</p>

		<div class="landing-actions">
			<a href="/docs/overview" class="btn-primary">
				<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
				Get Started
			</a>
			<a href="/docs/build" class="btn-secondary">
				<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
				Build Guide
			</a>
			<a href="/docs/api" class="btn-secondary">
				<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>
				API Reference
			</a>
		</div>

		<!-- Feature grid -->
		<div class="landing-grid">
			<a href="/docs/kernel" class="landing-card">
				<div class="landing-card-icon">⚙️</div>
				<div class="landing-card-title">Lumina Kernel</div>
				<div class="landing-card-desc">NT-inspired executive with full PCB, process table, hybrid scheduler, and context switching.</div>
			</a>
			<a href="/docs/memory" class="landing-card">
				<div class="landing-card-icon">🧠</div>
				<div class="landing-card-title">Memory System</div>
				<div class="landing-card-desc">PMM bitmap allocator, 4-level paging VMM, and SASY handle-based segment allocator.</div>
			</a>
			<a href="/docs/llm" class="landing-card">
				<div class="landing-card-icon">🤖</div>
				<div class="landing-card-title">In-Kernel LLM</div>
				<div class="landing-card-desc">GGUF inference engine with quantization, KV-cache, chat templates, and 13 syscalls.</div>
			</a>
			<a href="/docs/api" class="landing-card">
				<div class="landing-card-icon">📡</div>
				<div class="landing-card-title">Networking</div>
				<div class="landing-card-desc">virtio-net PCI driver, Ethernet/ARP/IPv4/TCP stack, and HTTP/1.1 client.</div>
			</a>
			<a href="/docs/audio" class="landing-card">
				<div class="landing-card-icon">🔊</div>
				<div class="landing-card-title">Audio (VoiceBox)</div>
				<div class="landing-card-desc">SB16, AC97, ISA and HDA backends. WAV/MP3 playback with background audio clock.</div>
			</a>
			<a href="/docs/filesystem" class="landing-card">
				<div class="landing-card-icon">📂</div>
				<div class="landing-card-title">BranchFS</div>
				<div class="landing-card-desc">B+ tree filesystem with O(log n) operations, directory support, and RAM/PMEM backends.</div>
			</a>
		</div>

		<!-- Quick start -->
		<div style="margin-top:3rem;background:rgba(10,6,20,0.6);border:1px solid rgba(167,139,250,0.2);border-radius:12px;padding:1.25rem 1.5rem;text-align:left;max-width:560px;margin-inline:auto;">
			<div style="font-family:var(--font-heading);font-size:0.75rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:rgba(167,139,250,0.7);margin-bottom:0.75rem;">Quick Start</div>
			<pre style="margin:0;font-family:'Roboto Mono',monospace;font-size:0.85rem;color:#ede9fe;background:none;border:none;overflow-x:auto;"><code><span style="color:#a78bfa">cd</span> E:\Projects\GraceOS
<span style="color:#a78bfa">make</span> clean
<span style="color:#a78bfa">make</span> run</code></pre>
		</div>

		<div style="margin-top:1.5rem;font-size:0.8rem;color:rgba(160,148,200,0.6);">
			Requires FASM, Clang/LLVM, QEMU, and WSL (for GRUB). See the
			<a href="/docs/build" style="color:#a78bfa;text-decoration:none;">Build Guide</a>
			for details.
		</div>
	</div>
</div>
