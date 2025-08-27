// Checks if barcode has a valid prefix (10, 20, 30)
export function validateBarcodePrefix(code: string): { ok: boolean; message?: string } {
	if (!code || !/^(10|20|30)/.test(code)) {
		return { ok: false, message: 'Barcode must start with 10, 20, or 30' };
	}
	return { ok: true };
}

// Checks if enough time has passed since the last scan (throttle)
export function validateThrottle(lastScanTime: number | undefined, threshold = 500): { ok: boolean; message?: string } {
	const now = Date.now();
	if (lastScanTime && now - lastScanTime < threshold) {
		return { ok: false, message: 'Please wait before scanning again' };
	}
	return { ok: true };
}

// Checks for consecutive duplicate scans
export function validateDuplicate(code: string, lastScanned: string | undefined, lastScanTime: number | undefined, threshold = 500): { ok: boolean; message?: string } {
	if (!code || !lastScanned || !lastScanTime) return { ok: true };
	if (code === lastScanned && Date.now() - lastScanTime < threshold) {
		return { ok: false, message: 'Duplicate scan ignored' };
	}
	return { ok: true };
}
