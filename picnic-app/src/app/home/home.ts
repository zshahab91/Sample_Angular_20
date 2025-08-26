import { Component, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { throttleTime, distinctUntilChanged, filter as rxFilter } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { setToteBarcode } from '../store/tote-barcode.store';
import { createScannerMock } from '../../helpers/mock-scanner';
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
  private scannerSub?: Subscription;
  isSimulating = false;

  constructor(private api: ApiService, private store: Store, private router: Router) {}

  scan() {
    const code = this.barcode();
    if (!code) return;
    if (this.scannerSub) {
      this.scannerSub.unsubscribe();
      this.scannerSub = undefined;
      this.isSimulating = false;
    }
    this.api.getToteContents(code).subscribe({
      next: (result) => {
        if (result && result.article && typeof result.quantity === 'number') {
          this.store.dispatch(setToteBarcode({ article: result.article, quantity: result.quantity }));
          this.router.navigate(['/tote-details']);
        }
        console.log('Tote contents:', result);
      },
      error: (err) => {
        console.error('Failed to fetch tote contents', err);
      },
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
        rxFilter((code: string) => /^(10|20|30)/.test(code)),
        throttleTime(500, undefined, { leading: true, trailing: false }),
        distinctUntilChanged()
      )
      .subscribe((code: string) => {
        this.barcode.set(code);
        this.scan();
      });
  }

  ngOnDestroy(): void {
    if (this.scannerSub) this.scannerSub.unsubscribe();
  }
}
