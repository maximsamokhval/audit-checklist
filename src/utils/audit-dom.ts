const labelTimers = new WeakMap<HTMLButtonElement, number>();
const armTimers = new WeakMap<HTMLButtonElement, number>();

export async function copyToClipboard(text: string): Promise<boolean> {
	if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			// Fall back to execCommand below when Clipboard API is restricted.
		}
	}
	try {
		const textarea = document.createElement('textarea');
		textarea.value = text;
		textarea.setAttribute('readonly', '');
		textarea.style.position = 'fixed';
		textarea.style.left = '-9999px';
		document.body.appendChild(textarea);
		textarea.select();
		const copied = document.execCommand('copy');
		textarea.remove();
		return copied;
	} catch {
		return false;
	}
}

export function setTempButtonLabel(btn: HTMLButtonElement, tempText: string, durationMs = 1800): void {
	const defaultLabel = btn.dataset.defaultLabel ?? btn.textContent?.trim() ?? '';
	btn.dataset.defaultLabel = defaultLabel;

	const prevTimer = labelTimers.get(btn);
	if (prevTimer !== undefined) window.clearTimeout(prevTimer);

	btn.textContent = tempText;
	const timer = window.setTimeout(() => {
		btn.textContent = defaultLabel;
		labelTimers.delete(btn);
	}, durationMs);
	labelTimers.set(btn, timer);
}

export function handleArmedAction(
	btn: HTMLButtonElement,
	confirmLabel: string,
	onConfirmed: () => void,
	durationMs = 3500,
): void {
	const defaultLabel = btn.dataset.defaultLabel ?? btn.textContent?.trim() ?? '';
	btn.dataset.defaultLabel = defaultLabel;

	const prevTimer = armTimers.get(btn);
	if (prevTimer !== undefined) {
		window.clearTimeout(prevTimer);
		armTimers.delete(btn);
	}

	if (btn.dataset.armed === 'true') {
		btn.dataset.armed = 'false';
		btn.textContent = defaultLabel;
		onConfirmed();
		return;
	}

	btn.dataset.armed = 'true';
	btn.textContent = confirmLabel;
	const timer = window.setTimeout(() => {
		btn.dataset.armed = 'false';
		btn.textContent = defaultLabel;
		armTimers.delete(btn);
	}, durationMs);
	armTimers.set(btn, timer);
}
