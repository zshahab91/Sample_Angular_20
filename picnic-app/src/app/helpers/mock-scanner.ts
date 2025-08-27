import { fromEvent, Observable } from 'rxjs';
import { filter, map, shareReplay, tap } from 'rxjs/operators';

export const createScannerMock = (): Observable<string> => {
  let currentValue = '';

  return fromEvent<KeyboardEvent>(document, 'keydown').pipe(
    map((event): string => currentValue + event.key),
    tap((value) => (currentValue = value)),
    filter((keys) => keys.endsWith('Enter')),
    tap(() => (currentValue = '')),
    map((value) =>{
      console.log('Scanned barcode:', value);
      return value.slice(0, -5);
    }),
    shareReplay(1)
  );
};
