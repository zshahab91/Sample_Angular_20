import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
// Removed NgRx store usage from this component; tote is kept in a local signal
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
// no rxjs-interop needed anymore
import { ApiService } from '../../services/api.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-tote-details',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './tote-details.html',
  styleUrl: './tote-details.scss',
})
export class ToteDetailsComponent {
  // local signal holding the loaded tote (barcode, article, quantity)
  tote = signal<any | null>(null);
  poorCount = signal(0);
  loading = signal(false);

  toastMsg = signal<string | null>(null);
  toastType = signal<'success' | 'error'>('success');
  private toastUnsub?: () => void;

  // convenience getters for template
  get quantity() {
    return this.tote() ? this.tote().quantity : 0;
  }

  constructor(
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private toast: ToastService
  ) {
    this.toastUnsub = this.toast.onToast((msg, type) => {
      this.toastMsg.set(msg);
      this.toastType.set(type);
      setTimeout(() => this.toastMsg.set(null), 2500);
    });
    const qp = this.route.snapshot.queryParamMap;
    const code = qp.get('barcode');
    // Read article and quantity from navigation state
    const nav = (typeof window !== 'undefined' && (window as any).history?.state) || {};
    const article = nav.article;
    const quantity = nav.quantity;

    if (code && article && quantity) {
      this.tote.set({ barcode: code, article, quantity });
    } else if (code) {
      // If only barcode is present, fetch tote contents from backend
      this.loading.set(true);
      this.api.getToteContents(code).subscribe({
        next: (result) => {
          const contents = result?.contents ?? result;
          this.tote.set({ barcode: code, article: contents.article, quantity: contents.quantity });
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          this.toast.show(err?.error?.error || 'Failed to load tote', 'error');
          this.router.navigate(['/']);
        },
      });
    } else {
      // If we don't have enough data, redirect to home
      this.router.navigate(['/']);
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
    const poorCount = this.poorCount();
    const tote = this.tote();
    const barcode = tote?.barcode;
    if (!tote || !barcode) {
      this.toast.show('Missing tote or barcode.', 'error');
      this.router.navigate(['/']);
      return;
    }

    if (poorCount === 0) {
      // complete the tote and return to home
      this.api.completeTote(barcode).subscribe({
        next: (res) => {
          this.loading.set(false);
          this.toast.show(res?.message || 'Tote completed successfully.', 'success');
          setTimeout(() => this.router.navigate(['/']), 2500);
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
    this.router.navigate(['/report-issue'], {
      queryParams: {
        barcode,
        poorCount,
      },
    });
  }
  ngOnDestroy(): void {
    if (this.toastUnsub) this.toastUnsub();
  }
}
