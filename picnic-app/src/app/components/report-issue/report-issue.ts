import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-report-issue',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatListModule,
    MatButtonModule,
    FormsModule,
    MatIconModule,
  ],
  templateUrl: './report-issue.html',
  styleUrl: './report-issue.scss',
})
export class ReportIssueComponent {
  // static list of issues
  issues = ['Damaged', 'Mold', 'Ripeness', 'Color'];
  selected = signal<string | null>(null);
  loading = signal(false);

  // barcode and poorCount passed in router state
  barcode: string | undefined;
  poorCount: number | undefined;

  toastMsg = signal<string | null>(null);
  toastType = signal<'success' | 'error'>('success');
  private toastUnsub?: () => void;

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    private api: ApiService,
    private toast: ToastService
  ) {
    this.toastUnsub = this.toast.onToast((msg, type) => {
      this.toastMsg.set(msg);
      this.toastType.set(type);
      setTimeout(() => this.toastMsg.set(null), 2500);
    });
    // Read barcode from query params and poorCount from navigation state
    const qp = this.route.snapshot.queryParamMap;
    const barcode = qp.get('barcode');
    const poorCount = qp.get('poorCount');
    if (!barcode || poorCount === null || poorCount === undefined) {
      this.router.navigate(['/']);
      return;
    }

    this.barcode = barcode;
    this.poorCount = Number(poorCount);
  }

  select(issue: string) {
    this.selected.set(issue);
  }

  submit() {
    const issue = this.selected();
    if (!issue) {
      this.toast.show('Please select an issue', 'error');
      return;
    }
    if (!this.barcode) {
      this.toast.show('Missing barcode', 'error');
      return;
    }

    this.loading.set(true);

    const payload = { issue, quantity: this.poorCount || 0 };
    this.api.reportIssue(this.barcode, payload).subscribe({
      next: (res) => {
        // stop loading, show success, then redirect after 500ms so user sees the toast
        this.loading.set(false);
        this.toast.show(res?.message || 'Tote completed successfully.', 'success');
        setTimeout(() => this.router.navigate(['/']), 2500);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.show(err?.error?.error || 'Failed to report issue', 'error');
      },
    });
  }

  cancel() {
    this.router.navigate(['/']);
  }
  onDestroy(): void {
    if (this.toastUnsub) this.toastUnsub();
  }
}
