export interface NavItem {
	label: string;
	href: string;
}

export interface NavSection {
	title: string;
	items: NavItem[];
}

export const navSections: NavSection[] = [
	{
		title: 'Getting Started',
		items: [
			{ label: 'Overview', href: '/docs/overview' },
			{ label: 'Build Guide', href: '/docs/build' },
			{ label: 'Status', href: '/docs/status' }
		]
	},
	{
		title: 'Architecture',
		items: [
			{ label: 'Architecture', href: '/docs/architecture' },
			{ label: 'Kernel', href: '/docs/kernel' },
			{ label: 'Process Manager', href: '/docs/proc' },
			{ label: 'Memory Management', href: '/docs/memory' },
			{ label: 'SASY Allocator', href: '/docs/sasy' }
		]
	},
	{
		title: 'APIs & Interfaces',
		items: [
			{ label: 'API Reference', href: '/docs/api' },
			{ label: 'LLM Runtime', href: '/docs/llm' }
		]
	},
	{
		title: 'Subsystems',
		items: [
			{ label: 'Video', href: '/docs/video' },
			{ label: 'Audio', href: '/docs/audio' },
			{ label: 'Filesystem', href: '/docs/filesystem' },
			{ label: 'Time System', href: '/docs/time-system' }
		]
	},
	{
		title: 'Userland',
		items: [
			{ label: 'ChibiVM', href: '/docs/chivm' },
			{ label: 'SPM Security', href: '/docs/spm' },
			{ label: 'Ports', href: '/docs/ports' },
			{ label: 'now Command', href: '/docs/now' }
		]
	},
	{
		title: 'Development',
		items: [
			{ label: 'Debugging', href: '/docs/debugging' },
			{ label: 'BufferFix', href: '/docs/bufferfix' },
			{ label: 'Contributors', href: '/docs/contributors' }
		]
	}
];

/** Map a docs pathname slug to a human-readable label */
export const slugToLabel: Record<string, string> = Object.fromEntries(
	navSections.flatMap((s) => s.items).map((i) => [i.href.split('/').pop() ?? '', i.label])
);
