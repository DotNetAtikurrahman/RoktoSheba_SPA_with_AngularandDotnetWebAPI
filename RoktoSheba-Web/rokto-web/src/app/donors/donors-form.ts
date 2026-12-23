import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DonorService } from '../core/services';
import { BLOOD_GROUPS } from '../core/models';
import { UI } from '../core/ui';

@Component({
  selector: 'app-donors-form',
  imports: [UI],
  template: `
<h1>{{ id() ? 'Edit' : 'Add' }} donor</h1>
<form class="form" [formGroup]="form" (ngSubmit)="save()">
  <mat-form-field><mat-label>Full name</mat-label><input matInput type="text" formControlName="fullName"></mat-form-field><mat-form-field><mat-label>Phone (01XXXXXXXXX)</mat-label><input matInput type="tel" formControlName="phone"></mat-form-field><mat-form-field><mat-label>District</mat-label><input matInput type="text" formControlName="district"></mat-form-field><mat-form-field><mat-label>Gender</mat-label><mat-select formControlName="gender"><mat-option value="M">Male</mat-option><mat-option value="F">Female</mat-option></mat-select></mat-form-field><mat-form-field><mat-label>Blood group</mat-label><mat-select formControlName="bloodGroup">@for (g of groups; track g) { <mat-option [value]="g">{{ g | bloodGroup }}</mat-option> }</mat-select></mat-form-field><mat-form-field><mat-label>Date of birth</mat-label><input matInput type="date" formControlName="dateOfBirth"></mat-form-field><mat-form-field><mat-label>Weight (kg)</mat-label><input matInput type="number" formControlName="weightKg"></mat-form-field><mat-form-field><mat-label>Height (cm)</mat-label><input matInput type="number" formControlName="heightCm"></mat-form-field><mat-form-field><mat-label>Latitude</mat-label><input matInput type="number" formControlName="latitude"></mat-form-field><mat-form-field><mat-label>Longitude</mat-label><input matInput type="number" formControlName="longitude"></mat-form-field><mat-form-field><mat-label>Last donation date</mat-label><input matInput type="date" formControlName="lastDonationDate"></mat-form-field><mat-checkbox formControlName="isAvailable">Available to donate</mat-checkbox>
  <label>Photo (jpg, png, webp; max 2 MB) <input type="file" accept=".jpg,.jpeg,.png,.webp" (change)="pick($event)"></label>
  <div><button mat-flat-button type="submit" [disabled]="form.invalid">Save</button> <a mat-button routerLink="/donors">Cancel</a></div>
</form>`,
})
export class DonorForm implements OnInit {
  id = input<string>();
  private service = inject(DonorService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private photo: File | null = null;
  groups = BLOOD_GROUPS;

  form = this.fb.group({
    fullName: ['', Validators.required], phone: ['', [Validators.required, Validators.pattern(/^01[3-9]\d{8}$/)]], district: ['', Validators.required], gender: ['M', Validators.required],
    bloodGroup: ['', Validators.required], dateOfBirth: ['', Validators.required], weightKg: [60, [Validators.required, Validators.min(30), Validators.max(200)]],
    heightCm: [null as number | null], latitude: [null as number | null], longitude: [null as number | null],
    lastDonationDate: [''], isAvailable: [true],
  });

  ngOnInit() {
    const id = this.id();
    if (id) this.service.get(id).subscribe((x) => this.form.patchValue(x));
  }
  pick(event: Event) { this.photo = (event.target as HTMLInputElement).files?.[0] ?? null; }
  save() {
    this.service.save(this.form.getRawValue(), this.photo, this.id())
      .subscribe(() => this.router.navigate(['/donors']));
  }
}
