import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Donor } from '../core/models';
import { DonorService } from '../core/services';
import { UI } from '../core/ui';

@Component({
  selector: 'app-donors-details',
  imports: [UI],
  template: `
@if (item(); as x) {
  <h1>Donor</h1>
  @if (x.photoPath) { <img class="photo" [src]="x.photoPath" alt="Donor photo"> }
  <p><b>Name:</b> {{ x.fullName }}</p><p><b>Blood group:</b> <span class="group">{{ x.bloodGroup | bloodGroup }}</span></p><p><b>Phone:</b> {{ x.phone }}</p><p><b>District:</b> {{ x.district }}</p><p><b>Born:</b> {{ x.dateOfBirth | date }}</p><p><b>Weight:</b> {{ x.weightKg }} kg</p>
  <a mat-flat-button [routerLink]="['/donors', x.id, 'edit']">Edit</a> <a mat-button routerLink="/donors">Back to list</a>
}`,
})
export class DonorDetails implements OnInit {
  id = input.required<string>();
  private service = inject(DonorService);
  item = signal<Donor | null>(null);

  ngOnInit() {
    this.service.get(this.id()).subscribe((x) => this.item.set(x));
  }
}
