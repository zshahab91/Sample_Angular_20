import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ApiService } from '../services/api.service';
import { setToteBarcode } from './tote-barcode.store';
import { catchError, map, mergeMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { createAction, props } from '@ngrx/store';

// Action to trigger API call
export const loadToteBarcode = createAction(
  '[ToteBarcode/API] Load',
  props<{ barcode: string }>()
);

// Action for API failure
export const loadToteBarcodeFailure = createAction(
  '[ToteBarcode/API] Load Failure',
  props<{ error: any }>()
);

@Injectable({ providedIn: 'root' })
export class ToteBarcodeEffects {
  loadToteBarcode$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadToteBarcode),
      mergeMap(({ barcode }) =>
        this.api.getToteContents(barcode).pipe(
          map((result: any) => setToteBarcode({ barcode, article: result.article, quantity: result.quantity })),
          catchError(error => of(loadToteBarcodeFailure({ error })))
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private api: ApiService,
    private store: Store
  ) {}
}
