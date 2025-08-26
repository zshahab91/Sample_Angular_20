import { Observable } from 'rxjs';

/**
 * createScannerMock
 * Immediately emits a simulated barcode when subscribed to (no keydown required).
 * If `value` is provided it will be emitted; otherwise one of valid tote codes is chosen.
 * Returns an Observable that emits once and completes.
 */
export const createScannerMock = (value?: string, delay = 120): Observable<string> => {
  const prefixes = ['10', '20', '30'];

  const generateRandomBarcode = (length = 5) => {
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const remaining = length - prefix.length;
    let digits = '';
    for (let i = 0; i < remaining; i++) {
      digits += Math.floor(Math.random() * 10).toString();
    }
    return prefix + digits;
  };

  return new Observable<string>((subscriber) => {
    const code = value ?? generateRandomBarcode(5);
    const t = window.setTimeout(() => {
      subscriber.next(code);
      subscriber.complete();
    }, delay);

    return () => clearTimeout(t);
  });
};
