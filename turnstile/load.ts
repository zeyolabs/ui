/** The part of Cloudflare's `window.turnstile` that `Turnstile.svelte` uses. */
export type TurnstileApi = {
	remove(widgetId: string): void;
	render(
		container: HTMLElement,
		options: {
			/** Which form this is. The server rejects a token solved for another action. */
			action: string;
			'after-interactive-callback'?: () => void;
			/** `'interaction-only'` keeps the widget invisible unless Cloudflare wants a click. */
			appearance?: 'always' | 'execute' | 'interaction-only';
			'before-interactive-callback'?: () => void;
			callback: (token: string) => void;
			/** Return true to mark the error handled, so Turnstile doesn't throw it. */
			'error-callback': (code: string) => boolean;
			'expired-callback': () => void;
			'response-field': boolean;
			sitekey: string;
			size?: 'compact' | 'flexible' | 'invisible' | 'normal';
			theme: 'auto' | 'dark' | 'light';
			'timeout-callback'?: () => void;
			'unsupported-callback'?: () => void;
		}
	): string | undefined;
	reset(widgetId: string): void;
};

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let loading: Promise<null | TurnstileApi> | undefined;

function api(): null | TurnstileApi {
	return (window as { turnstile?: TurnstileApi }).turnstile ?? null;
}

/**
 * Cloudflare's Turnstile API, loading its script once per page. Null when the script fails to
 * load or loads without defining `window.turnstile` (blocked, rewritten by an extension or a bot).
 */
export function loadTurnstile(): Promise<null | TurnstileApi> {
	if (api()) return Promise.resolve(api());
	loading ??= new Promise((resolve) => {
		const script = document.createElement('script');
		script.src = SCRIPT_URL;
		script.async = true;
		script.addEventListener('load', () => resolve(api()), { once: true });
		script.addEventListener(
			'error',
			() => {
				loading = undefined;
				script.remove();
				resolve(null);
			},
			{ once: true }
		);
		document.head.appendChild(script);
	});
	return loading;
}
