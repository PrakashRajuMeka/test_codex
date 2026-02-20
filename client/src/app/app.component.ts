import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);

  readonly form = this.fb.group({
    keywords: [''],
    titles: ['Recruiter, Talent Acquisition'],
    locations: ['United States'],
    limit: [300, [Validators.min(1), Validators.max(1000)]]
  });

  loading = false;
  error = '';
  result: any;

  runPipeline(): void {
    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    this.error = '';
    this.result = null;

    const value = this.form.value;
    const payload = {
      criteria: {
        keywords: value.keywords || '',
        titles: (value.titles || '').split(',').map((s) => s.trim()).filter(Boolean),
        locations: (value.locations || '').split(',').map((s) => s.trim()).filter(Boolean)
      },
      limit: value.limit || 300
    };

    this.http.post('/api/prospects/run', payload).subscribe({
      next: (res) => {
        this.result = res;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.detail || 'Unable to run pipeline.';
        this.loading = false;
      }
    });
  }
}
