// (No top-level code here)
import { Component, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import {
  distinctUntilChanged,
  filter as rxFilter,

  tap,
} from 'rxjs/operators';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { createScannerMock } from '../../helpers/mock-scanner';
import {
  validateBarcodePrefix,
  validateThrottle,
  validateDuplicate,
} from '../../helpers/scan-utils';
import { ToastService } from '../../services/toast.service';
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    FormsModule,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent implements OnDestroy {
  protected readonly title = signal('picnic-app');
  barcode = signal('');
  private lastScanned?: string;
  private lastScanTime?: number;
  private scannerSub?: Subscription;
  lastScannedBarcode = signal<string | null>(null);
  scannerActive = signal(true);

  toastMsg = signal<string | null>(null);
  toastType = signal<'success' | 'error'>('success');
  private toastUnsub?: () => void;

  constructor(private api: ApiService, private router: Router, private toast: ToastService) {
    this.toastUnsub = this.toast.onToast((msg, type) => {
      this.toastMsg.set(msg);
      this.toastType.set(type);
      setTimeout(() => this.toastMsg.set(null), 2500);
    });
    // Listen for barcode scans from createScannerMock, with validation and deduplication (browser only)
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      let lastScanned: string | undefined;
      let lastScanTime: number | undefined;
      this.scannerSub = createScannerMock()
        .pipe(
          tap((barcode: string) => {
            const v = validateBarcodePrefix(barcode);
            if (!v.ok) this.toast.show(v.message!, 'error');
          }),
          rxFilter((barcode: string) => validateBarcodePrefix(barcode).ok),
          tap((_barcode: string) => {
            const v = validateThrottle(lastScanTime);
            if (!v.ok) this.toast.show(v.message!, 'error');
          }),
          rxFilter((_barcode: string) => {
            const v = validateThrottle(lastScanTime);
            if (!v.ok) return false;
            lastScanTime = Date.now();
            return true;
          }),
          tap((barcode: string) => {
            const v = validateDuplicate(barcode, lastScanned, lastScanTime);
            if (!v.ok) this.toast.show(v.message!, 'error');
          }),
          rxFilter((barcode: string) => {
            const v = validateDuplicate(barcode, lastScanned, lastScanTime);
            if (!v.ok) return false;
            lastScanned = barcode;
            return true;
          }),
          distinctUntilChanged()
        )
        .subscribe((barcode: string) => {
          this.lastScannedBarcode.set(barcode);
          this.barcode.set(barcode);
          this.scan();
        });
    }
  }

  scan() {
    const code = this.barcode();
    // API call for tote contents; validation and throttling are handled in the scanner pipeline
    this.api.getToteContents(code).subscribe({
      next: (result) => {
        const contents = result?.contents ?? result;
        this.router.navigate(['/tote-details'], {
          queryParams: {
            barcode: code,
          },
          state: {
            article: contents.article,
            quantity: contents.quantity,
          },
        });
      },
      error: (err) => {
        this.toast.show(err?.error?.error || 'Failed to load tote', 'error');
      },
    });
  }

  // Simulator removed: always listening for barcode scans

  ngOnDestroy(): void {
    if (this.scannerSub) this.scannerSub.unsubscribe();
    if (this.toastUnsub) this.toastUnsub();
  }
}
