import { createAction, createReducer, on, props } from '@ngrx/store';

// State interface
export interface ToteBarcodeState {
  article: {
    name: string;
    image: string;
  } | null;
  quantity: number;
}

export const initialState: ToteBarcodeState = {
  article: null,
  quantity: 0,
};

// Actions
export const setToteBarcode = createAction(
  '[ToteBarcode] Set',
  props<{ article: { name: string; image: string }; quantity: number }>()
);

export const clearToteBarcode = createAction('[ToteBarcode] Clear');

// Reducer
export const toteBarcodeReducer = createReducer(
  initialState,
  on(setToteBarcode, (state, { article, quantity }) => ({ ...state, article, quantity })),
  on(clearToteBarcode, () => initialState)
);
