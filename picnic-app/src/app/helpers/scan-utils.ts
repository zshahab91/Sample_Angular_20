import { Observable, OperatorFunction } from "rxjs";

// Small utilities to validate and debounce scanner inputs.
export function isAllowedBarcode(code: string): code is string {
  return typeof code === 'string' && /^(10|20|30)/.test(code);
}

export function validateScan(code: string): { ok: boolean; message?: string } {
  if (!code || (typeof code === 'string' && code.trim().length === 0)) {
    return { ok: false, message: 'Please enter or scan a barcode' };
  }
  if (typeof code !== 'string' || !isAllowedBarcode(code)) {
    return { ok: false, message: 'Barcode has an invalid prefix' };
  }
  return { ok: true };
}

export function isDuplicateScan(
  code: string | undefined,
  lastScanned: string | undefined,
  lastScanTime: number | undefined,
  threshold = 500
): boolean {
  if (!code || !lastScanned || !lastScanTime) return false;
  return code === lastScanned && Date.now() - lastScanTime < threshold;
}

// Operator that filters out duplicate values seen within `threshold` ms.
// It keeps its own last value/time state in the operator closure so it can be reused across streams.
export function duplicateFilterWithin(threshold = 500): OperatorFunction<string, string> {
  return (source: Observable<string>) =>
    new Observable<string>((subscriber) => {
      let last: string | undefined;
      let lastTime: number | undefined;
      const sub = source.subscribe({
        next(v) {
          if (isDuplicateScan(v, last, lastTime, threshold)) return;
          last = v;
          lastTime = Date.now();
          subscriber.next(v);
        },
        error(err) {
          subscriber.error(err);
        },
        complete() {
          subscriber.complete();
        },
      });
      return () => sub.unsubscribe();
    });
}
