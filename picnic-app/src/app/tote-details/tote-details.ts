import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store, select } from '@ngrx/store';
import { ToteBarcodeState, setToteBarcode } from '../store/tote-barcode.store';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { toSignal } from '@angular/core/rxjs-interop';
import { ApiService } from '../services/api.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-tote-details',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './tote-details.html',
  styleUrl: './tote-details.scss',
})
export class ToteDetailsComponent {
  // convert the store observable to a signal so templates can use @if cleanly
  tote = null as any;
  poorCount = signal(0);
  loading = signal(false);

  // convenience getters for template
  get quantity() {
    return this.tote() ? this.tote().quantity : 0;
  }

  constructor(
    private store: Store<{ toteBarcode: ToteBarcodeState }>,
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private toast: ToastService
  ) {
    this.tote = toSignal(this.store.pipe(select('toteBarcode')));
    // If the URL contains a barcode, try to load its contents (useful for deep links)
    const qp = this.route.snapshot.queryParamMap;
    const code = qp.get('barcode');
    if (code) {
      const current = this.tote();
      if (!current || current.barcode !== code) {
        this.loading.set(true);
        this.api.getToteContents(code).subscribe({
          next: (result) => {
            const contents = result?.contents ?? result;
            this.store.dispatch(
              setToteBarcode({ barcode: code, article: contents.article, quantity: contents.quantity })
            );
            this.loading.set(false);
          },
          error: (err) => {
            this.loading.set(false);
            this.toast.show(err?.error?.error || 'Failed to load tote', 'error');
            this.router.navigate(['/']);
          },
        });
      }
    }
  }

  increment() {
    const max = this.quantity || 0;
    this.poorCount.set(Math.min(max, this.poorCount() + 1));
  }

  decrement() {
    this.poorCount.set(Math.max(0, this.poorCount() - 1));
  }

  cancel() {
    this.router.navigate(['/']);
  }

  confirm() {
    const poor = this.poorCount();
    const tote = this.tote();
    const barcode = tote?.barcode;
    if (!tote || !barcode) {
      this.toast.show('Missing tote or barcode.', 'error');
      this.router.navigate(['/']);
      return;
    }

    if (poor === 0) {
      // complete the tote and return to home
      this.api.completeTote(barcode).subscribe({
        next: (res) => {
          this.loading.set(false);
          this.toast.show(res?.message || 'Tote completed successfully.', 'success');
          setTimeout(() => this.router.navigate(['/']), 500);
        },
        error: (err) => {
          this.loading.set(false);
          this.toast.show(err?.error?.error || 'Failed to complete tote', 'error');
        },
      });
      return;
    }

    // poor > 0 -> go to report issue screen (screen 3)
    // pass state (barcode and poorCount)
    this.router.navigate(['/report-issue'], { state: { barcode, poorCount: poor } });
  }
}
