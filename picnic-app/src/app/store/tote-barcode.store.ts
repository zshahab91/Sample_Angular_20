import { createAction, createReducer, on, props } from '@ngrx/store';

// State interface
export interface ToteBarcodeState {
  article: {
    name: string;
    image: string;
  } | null;
  quantity: number;
  // original scanned barcode string (needed for complete/report calls)
  barcode?: string;
}

export const initialState: ToteBarcodeState = {
  article: null,
  quantity: 0,
  barcode: '',
};

// Actions
export const setToteBarcode = createAction(
  '[ToteBarcode] Set',
  props<{ barcode?: string; article: { name: string; image: string }; quantity: number }>()
);

export const clearToteBarcode = createAction('[ToteBarcode] Clear');

// Reducer
export const toteBarcodeReducer = createReducer(
  initialState,
  on(setToteBarcode, (state, { article, quantity, barcode }) => ({ ...state, article, quantity, barcode })),
  on(clearToteBarcode, () => initialState)
);
