import { Component, inject, input, OnInit, signal } from '@angular/core';
import { BloodRequest, DonorView } from '../core/models';
import { RequestService } from '../core/services';
import { UI } from '../core/ui';

@Component({
  selector: 'app-requests-details',
  imports: [UI],
  template: `
@if (item(); as x) {
  <h1>Blood request</h1>
  @if (x.photoPath) { <img class="photo" [src]="x.photoPath" alt="Blood request photo"> }
  <p><b>Patient:</b> {{ x.patientName }}</p><p><b>Blood group:</b> <span class="group">{{ x.bloodGroup | bloodGroup }}</span></p><p><b>Hospital:</b> {{ x.hospital }}, {{ x.district }}</p><p><b>Contact:</b> {{ x.contactPhone }}</p><p><b>Needed:</b> {{ x.neededDate | date }} at {{ x.neededTime }}</p><p><b>Bags:</b> {{ x.bagsNeeded }}</p><p><b>Status:</b> {{ x.status }}</p>
  <a mat-flat-button [routerLink]="['/requests', x.id, 'edit']">Edit</a> <a mat-button routerLink="/requests">Back to list</a>
}
<h2>Matching donors</h2>
@for (m of matches(); track m.donor.id) {
  <p><span class="group">{{ m.donor.bloodGroup | bloodGroup }}</span> <a [routerLink]="['/donors', m.donor.id]">{{ m.donor.fullName }}</a> {{ m.donor.phone }}</p>
} @empty { <p>No eligible donor in this district, or the request is closed.</p> }`,
})
export class RequestDetails implements OnInit {
  id = input.required<string>();
  private service = inject(RequestService);
  item = signal<BloodRequest | null>(null);
  matches = signal<DonorView[]>([]);

  ngOnInit() {
    this.service.get(this.id()).subscribe((x) => this.item.set(x));
    this.service.matches(this.id()).subscribe((m) => this.matches.set(m));
  }
}
