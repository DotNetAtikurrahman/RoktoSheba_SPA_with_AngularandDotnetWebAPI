import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DonationService } from '../core/services';
import { BloodRequest, DonorView } from '../core/models';
import { DonorService, RequestService } from '../core/services';
import { UI } from '../core/ui';

@Component({
  selector: 'app-donations-form',
  imports: [UI],
  template: `
<h1>{{ id() ? 'Edit' : 'Add' }} donation</h1>
<form class="form" [formGroup]="form" (ngSubmit)="save()">
  <mat-form-field><mat-label>Donor</mat-label><mat-select formControlName="donorId">@for (d of donors(); track d.donor.id) { <mat-option [value]="d.donor.id">{{ d.donor.fullName }} ({{ d.donor.bloodGroup | bloodGroup }})</mat-option> }</mat-select></mat-form-field><mat-form-field><mat-label>Blood request</mat-label><mat-select formControlName="bloodRequestId">@for (r of requests(); track r.id) { <mat-option [value]="r.id">{{ r.patientName }} ({{ r.bloodGroup | bloodGroup }}, {{ r.status }})</mat-option> }</mat-select></mat-form-field><mat-form-field><mat-label>Donation date</mat-label><input matInput type="date" formControlName="donatedOn"></mat-form-field><mat-form-field><mat-label>Volume (ml)</mat-label><input matInput type="number" formControlName="volumeMl"></mat-form-field><mat-form-field><mat-label>Receipt number</mat-label><input matInput type="number" formControlName="receiptNumber"></mat-form-field><mat-form-field><mat-label>Notes</mat-label><input matInput type="text" formControlName="notes"></mat-form-field>
  <label>Photo (jpg, png, webp; max 2 MB) <input type="file" accept=".jpg,.jpeg,.png,.webp" (change)="pick($event)"></label>
  <div><button mat-flat-button type="submit" [disabled]="form.invalid">Save</button> <a mat-button routerLink="/donations">Cancel</a></div>
</form>`,
})
export class DonationForm implements OnInit {
  id = input<string>();
  private service = inject(DonationService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private photo: File | null = null;
  private donorService = inject(DonorService);
  private requestService = inject(RequestService);
  donors = signal<DonorView[]>([]);
  requests = signal<BloodRequest[]>([]);

  form = this.fb.group({
    donorId: [null as number | null, Validators.required], bloodRequestId: [null as number | null, Validators.required], donatedOn: ['', Validators.required],
    volumeMl: [450, [Validators.required, Validators.min(200), Validators.max(500)]], receiptNumber: [null as number | null, Validators.required], notes: [''],
  });

  ngOnInit() {
    this.donorService.getAll().subscribe((d) => this.donors.set(d));
    this.requestService.getAll().subscribe((r) => this.requests.set(r));
    if (this.id()) {
      this.form.controls.donorId.disable();
      this.form.controls.bloodRequestId.disable();
    }
    const id = this.id();
    if (id) this.service.get(id).subscribe((x) => this.form.patchValue(x));
  }
  pick(event: Event) { this.photo = (event.target as HTMLInputElement).files?.[0] ?? null; }
  save() {
    this.service.save(this.form.getRawValue(), this.photo, this.id())
      .subscribe(() => this.router.navigate(['/donations']));
  }
}
