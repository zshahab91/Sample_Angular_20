import { Component, signal, OnDestroy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { throttleTime, distinctUntilChanged, filter as rxFilter } from 'rxjs/operators';
import { createScannerMock } from '../helpers/mock-scanner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnDestroy {
  protected readonly title = signal('picnic-app');
  // use a signal so UI updates correctly under zoneless change detection
  barcode = signal('');

  private scannerSub?: Subscription;
  isSimulating = false;

  scan() {
    // handle a scanned barcode
    // read the signal value with barcode()
    console.log('scanned barcode', this.barcode());
  }

  toggleSimulator() {
    if (this.scannerSub) {
      this.scannerSub.unsubscribe();
      this.scannerSub = undefined;
      this.isSimulating = false;
      return;
    }

    // Start simulator subscription
    this.isSimulating = true;
    this.scannerSub = createScannerMock()
      .pipe(
        // ignore non-tote barcodes; only allow prefixes 10, 20 or 30
        rxFilter((code: string) => /^(10|20|30)/.test(code)),
        // prevent responding to duplicate scans within 500ms
        throttleTime(500, undefined, { leading: true, trailing: false }),
        // ignore consecutive identical barcodes
        distinctUntilChanged()
      )
      .subscribe((code: string) => {
        // set the signal value so the template updates immediately
        this.barcode.set(code);
        this.scan();
      });
  }

  ngOnDestroy(): void {
    if (this.scannerSub) this.scannerSub.unsubscribe();
  }
}
