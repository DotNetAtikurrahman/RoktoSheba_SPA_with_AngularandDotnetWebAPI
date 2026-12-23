import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Donation } from '../core/models';
import { DonationService } from '../core/services';
import { UI } from '../core/ui';

@Component({
  selector: 'app-donations-list',
  imports: [UI],
  template: `
<div class="head"><h1>Donations</h1><a mat-flat-button routerLink="/donations/new">Add new</a></div>
<div class="wrap"><table mat-table [dataSource]="items()">
<ng-container matColumnDef="photo"><th mat-header-cell *matHeaderCellDef>Photo</th><td mat-cell *matCellDef="let x">@if (x.photoPath) { <img class="thumb" [src]="x.photoPath" alt=""> }</td></ng-container>
<ng-container matColumnDef="date"><th mat-header-cell *matHeaderCellDef>Date</th><td mat-cell *matCellDef="let x">{{ x.donatedOn | date }}</td></ng-container>
<ng-container matColumnDef="donor"><th mat-header-cell *matHeaderCellDef>Donor ID</th><td mat-cell *matCellDef="let x">{{ x.donorId }}</td></ng-container>
<ng-container matColumnDef="request"><th mat-header-cell *matHeaderCellDef>Request ID</th><td mat-cell *matCellDef="let x">{{ x.bloodRequestId }}</td></ng-container>
<ng-container matColumnDef="volume"><th mat-header-cell *matHeaderCellDef>Volume</th><td mat-cell *matCellDef="let x">{{ x.volumeMl }} ml</td></ng-container>
<ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th><td mat-cell *matCellDef="let x">
  <a mat-button [routerLink]="['/donations', x.id]">Details</a>
  <a mat-button [routerLink]="['/donations', x.id, 'edit']">Edit</a>
  <button mat-button (click)="remove(x.id)">Delete</button>
</td></ng-container>
<tr mat-header-row *matHeaderRowDef="columns"></tr><tr mat-row *matRowDef="let row; columns: columns"></tr>
</table></div>`,
})
export class DonationList implements OnInit {
  private service = inject(DonationService);
  items = signal<Donation[]>([]);
  columns = ['photo', 'date', 'donor', 'request', 'volume', 'actions'];

  ngOnInit() { this.load(); }
  load() { this.service.getAll().subscribe((data) => this.items.set(data)); }
  remove(id: number) {
    if (confirm('Delete this record?')) this.service.delete(id).subscribe(() => this.load());
  }
}
