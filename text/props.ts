export type Align = 'center' | 'left' | 'right';

export const ALIGN_CLASS: Record<Align, string> = {
	center: 'text-center',
	left: 'text-left',
	right: 'text-right',
};

/** `break` lets a long unbroken string (an email, a URL) wrap instead of overflowing. */
export type Wrap = 'break' | 'nowrap' | 'pre-wrap';

export const WRAP_CLASS: Record<Wrap, string> = {
	break: 'break-words',
	nowrap: 'whitespace-nowrap',
	'pre-wrap': 'whitespace-pre-wrap',
};
