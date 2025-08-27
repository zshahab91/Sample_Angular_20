import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store, select } from '@ngrx/store';
import { ToteBarcodeState } from '../store/tote-barcode.store';
import { MatCardModule } from '@angular/material/card';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-tote-details',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  templateUrl: './tote-details.html',
  styleUrl: './tote-details.scss'
})
export class ToteDetailsComponent {
  // convert the store observable to a signal so templates can use @if cleanly
  tote = null as any;

  constructor(private store: Store<{ toteBarcode: ToteBarcodeState }>) {
    this.tote = toSignal(this.store.pipe(select('toteBarcode')));
  }
}
