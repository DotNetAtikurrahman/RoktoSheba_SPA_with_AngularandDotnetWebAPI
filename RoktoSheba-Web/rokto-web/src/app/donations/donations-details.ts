import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Donation } from '../core/models';
import { DonationService } from '../core/services';
import { UI } from '../core/ui';

@Component({
  selector: 'app-donations-details',
  imports: [UI],
  template: `
@if (item(); as x) {
  <h1>Donation</h1>
  @if (x.photoPath) { <img class="photo" [src]="x.photoPath" alt="Donation photo"> }
  <p><b>Donor:</b> <a [routerLink]="['/donors', x.donorId]">View donor</a></p><p><b>Request:</b> <a [routerLink]="['/requests', x.bloodRequestId]">View request</a></p><p><b>Date:</b> {{ x.donatedOn | date }}</p><p><b>Volume:</b> {{ x.volumeMl }} ml</p><p><b>Receipt:</b> {{ x.receiptNumber }}</p><p><b>Notes:</b> {{ x.notes }}</p>
  <a mat-flat-button [routerLink]="['/donations', x.id, 'edit']">Edit</a> <a mat-button routerLink="/donations">Back to list</a>
}`,
})
export class DonationDetails implements OnInit {
  id = input.required<string>();
  private service = inject(DonationService);
  item = signal<Donation | null>(null);

  ngOnInit() {
    this.service.get(this.id()).subscribe((x) => this.item.set(x));
  }
}
