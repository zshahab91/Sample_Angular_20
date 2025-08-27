import { Component, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { Subscription, of } from 'rxjs';
import { distinctUntilChanged, filter as rxFilter, throttleTime, switchMap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { createScannerMock } from '../../../helpers/mock-scanner';
import { validateScan, isDuplicateScan, isAllowedBarcode, duplicateFilterWithin } from '../../helpers/scan-utils';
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
  isSimulating = false;

  toastMsg = signal<string | null>(null);
  toastType = signal<'success' | 'error'>('success');
  private toastUnsub?: () => void;

  constructor(private api: ApiService, private router: Router, private toast: ToastService) {
    this.toastUnsub = this.toast.onToast((msg, type) => {
      this.toastMsg.set(msg);
      this.toastType.set(type);
      setTimeout(() => this.toastMsg.set(null), 2500);
    });
  }

  scan() {
    const code = this.barcode();
    const v = validateScan(code);
    if (!v.ok) {
      this.toast.show(v.message || 'Invalid barcode', 'error');
      return;
    }
    if (isDuplicateScan(code, this.lastScanned, this.lastScanTime)) return;
    this.lastScanned = code;
    this.lastScanTime = Date.now();
    if (this.scannerSub) {
      this.scannerSub.unsubscribe();
      this.scannerSub = undefined;
      this.isSimulating = false;
    }
    // Throttle API call to 500ms
    of(code).pipe(
      throttleTime(500),
      switchMap((barcode) => this.api.getToteContents(barcode))
    ).subscribe({
      next: (result) => {
        const contents = result?.contents ?? result;
        this.router.navigate(['/tote-details'], {
          queryParams: {
            barcode: code,
          },
          state: {
            article: contents.article,
            quantity: contents.quantity
          }
        });
      },
      error: (err) => {
        this.toast.show(err?.error?.error || 'Failed to load tote', 'error');
      }
    });
  }

  toggleSimulator() {
    if (this.scannerSub) {
      this.scannerSub.unsubscribe();
      this.scannerSub = undefined;
      this.isSimulating = false;
      return;
    }
    this.isSimulating = true;
    this.scannerSub = createScannerMock()
      .pipe(
        rxFilter(isAllowedBarcode),
        duplicateFilterWithin(500),
        distinctUntilChanged(),
        throttleTime(500)
      )
      .subscribe((code: string) => {
        this.barcode.set(code);
        this.scan();
      });
  }

  ngOnDestroy(): void {
    if (this.scannerSub) this.scannerSub.unsubscribe();
    if (this.toastUnsub) this.toastUnsub();
  }
}
