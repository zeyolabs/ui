import { loadConfig } from '@sveltejs/load-config';
import { base, config, svelteRules } from '@zeyolabs/kit/eslint-config';

const svelteConfig = (await loadConfig('./', { traverse: false }))?.config;

export default config(...base(), ...svelteRules(svelteConfig), {
	languageOptions: {
		parserOptions: {
			tsconfigRootDir: import.meta.dirname,
		},
	},
	rules: {
		// Same as ui's root config: one icon per import, like the components.
		'no-restricted-imports': [
			'error',
			{
				paths: [
					{
						allowTypeImports: true,
						message: "Import one icon: `import Search from '@lucide/svelte/icons/search'`.",
						name: '@lucide/svelte',
					},
				],
			},
		],
		// These three are warnings in the showcase pages; the apps proper keep the stricter defaults.
		'svelte/no-navigation-without-resolve': 'warn',
		'svelte/no-unused-svelte-ignore': 'warn',
		'svelte/prefer-svelte-reactivity': 'warn',
	},
});
