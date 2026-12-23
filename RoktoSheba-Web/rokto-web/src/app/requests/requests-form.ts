import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { RequestService } from '../core/services';
import { BLOOD_GROUPS } from '../core/models';
import { UI } from '../core/ui';

@Component({
  selector: 'app-requests-form',
  imports: [UI],
  template: `
<h1>{{ id() ? 'Edit' : 'Add' }} blood request</h1>
<form class="form" [formGroup]="form" (ngSubmit)="save()">
  <mat-form-field><mat-label>Patient name</mat-label><input matInput type="text" formControlName="patientName"></mat-form-field><mat-form-field><mat-label>Hospital</mat-label><input matInput type="text" formControlName="hospital"></mat-form-field><mat-form-field><mat-label>District</mat-label><input matInput type="text" formControlName="district"></mat-form-field><mat-form-field><mat-label>Contact phone</mat-label><input matInput type="tel" formControlName="contactPhone"></mat-form-field><mat-form-field><mat-label>Blood group</mat-label><mat-select formControlName="bloodGroup">@for (g of groups; track g) { <mat-option [value]="g">{{ g | bloodGroup }}</mat-option> }</mat-select></mat-form-field><mat-form-field><mat-label>Bags needed</mat-label><input matInput type="number" formControlName="bagsNeeded"></mat-form-field><mat-form-field><mat-label>Needed date</mat-label><input matInput type="date" formControlName="neededDate"></mat-form-field><mat-form-field><mat-label>Needed time</mat-label><input matInput type="time" formControlName="neededTime"></mat-form-field><mat-checkbox formControlName="isUrgent">Urgent</mat-checkbox><mat-checkbox formControlName="isCancelled">Cancelled</mat-checkbox>
  <label>Photo (jpg, png, webp; max 2 MB) <input type="file" accept=".jpg,.jpeg,.png,.webp" (change)="pick($event)"></label>
  <div><button mat-flat-button type="submit" [disabled]="form.invalid">Save</button> <a mat-button routerLink="/requests">Cancel</a></div>
</form>`,
})
export class RequestForm implements OnInit {
  id = input<string>();
  private service = inject(RequestService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private photo: File | null = null;
  groups = BLOOD_GROUPS;

  form = this.fb.group({
    patientName: ['', Validators.required], hospital: ['', Validators.required], district: ['', Validators.required], contactPhone: ['', [Validators.required, Validators.pattern(/^01[3-9]\d{8}$/)]],
    bloodGroup: ['', Validators.required], bagsNeeded: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
    neededDate: ['', Validators.required], neededTime: ['', Validators.required], isUrgent: [false], isCancelled: [false],
  });

  ngOnInit() {
    const id = this.id();
    if (id) this.service.get(id).subscribe((x) => this.form.patchValue({ ...x, isCancelled: x.status === 'Cancelled' }));
  }
  pick(event: Event) { this.photo = (event.target as HTMLInputElement).files?.[0] ?? null; }
  save() {
    this.service.save(this.form.getRawValue(), this.photo, this.id())
      .subscribe(() => this.router.navigate(['/requests']));
  }
}
