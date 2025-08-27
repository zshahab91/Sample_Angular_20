import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection, importProvidersFrom } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { StoreModule } from '@ngrx/store';
import { toteBarcodeReducer } from './store/tote-barcode.store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
  provideRouter(routes),
  importProvidersFrom(StoreModule.forRoot({ toteBarcode: toteBarcodeReducer })),
  importProvidersFrom(StoreDevtoolsModule.instrument({ maxAge: 25 })),
  provideHttpClient()
  ]
};
