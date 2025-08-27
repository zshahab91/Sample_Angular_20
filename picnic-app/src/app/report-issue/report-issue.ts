import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-report-issue',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatListModule, MatButtonModule, FormsModule],
  templateUrl: './report-issue.html',
  styleUrl: './report-issue.scss'
})
export class ReportIssueComponent {
  // static list of issues
  issues = ['Damaged', 'Mold', 'Ripeness', 'Color'];
  selected = signal<string | null>(null);
  loading = signal(false);

  // barcode and poorCount passed in router state
  barcode: string | undefined;
  poorCount: number | undefined;

  constructor(private router: Router, private route: ActivatedRoute, private api: ApiService, private toast: ToastService) {
    // Prefer query params for navigation state; fall back to history.state for compatibility
    const qp = this.route.snapshot.queryParamMap;
    const qpBarcode = qp.get('barcode') ?? (window && (window as any).history?.state?.barcode);
    const qpPoor = qp.get('poorCount') ?? (window && (window as any).history?.state?.poorCount);

    // Require both barcode and poorCount to be present; otherwise redirect to home
    if (!qpBarcode || qpPoor === null || qpPoor === undefined) {
      this.router.navigate(['/']);
      return;
    }

    this.barcode = qpBarcode;
    this.poorCount = Number(qpPoor);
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
        setTimeout(() => this.router.navigate(['/']), 500);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.show(err?.error?.error || 'Failed to report issue', 'error');
      }
    });
  }

  cancel() {
    this.router.navigate(['/']);
  }
}
