import { Component, inject, input, OnInit, signal } from '@angular/core';
import { DonorView } from '../core/models';
import { DonorService } from '../core/services';
import { UI } from '../core/ui';

@Component({
  selector: 'app-donors-list',
  imports: [UI],
  template: `
<div class="head"><h1>Donors</h1><a mat-flat-button routerLink="/donors/new">Add new</a></div>
<div class="wrap"><table mat-table [dataSource]="items()">
<ng-container matColumnDef="photo"><th mat-header-cell *matHeaderCellDef>Photo</th><td mat-cell *matCellDef="let x">@if (x.donor.photoPath) { <img class="thumb" [src]="x.donor.photoPath" alt=""> }</td></ng-container>
<ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Name</th><td mat-cell *matCellDef="let x">{{ x.donor.fullName }}</td></ng-container>
<ng-container matColumnDef="group"><th mat-header-cell *matHeaderCellDef>Group</th><td mat-cell *matCellDef="let x"><span class="group">{{ x.donor.bloodGroup | bloodGroup }}</span></td></ng-container>
<ng-container matColumnDef="district"><th mat-header-cell *matHeaderCellDef>District</th><td mat-cell *matCellDef="let x">{{ x.donor.district }}</td></ng-container>
<ng-container matColumnDef="eligible"><th mat-header-cell *matHeaderCellDef>Can donate</th><td mat-cell *matCellDef="let x">{{ x.isEligible ? 'Yes' : 'No' }}</td></ng-container>
<ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th><td mat-cell *matCellDef="let x">
  <a mat-button [routerLink]="['/donors', x.donor.id]">Details</a>
  <a mat-button [routerLink]="['/donors', x.donor.id, 'edit']">Edit</a>
  <button mat-button (click)="remove(x.donor.id)">Delete</button>
</td></ng-container>
<tr mat-header-row *matHeaderRowDef="columns"></tr><tr mat-row *matRowDef="let row; columns: columns"></tr>
</table></div>`,
})
export class DonorList implements OnInit {
  private service = inject(DonorService);
  items = signal<DonorView[]>([]);
  columns = ['photo', 'name', 'group', 'district', 'eligible', 'actions'];

  ngOnInit() { this.load(); }
  load() { this.service.getAll().subscribe((data) => this.items.set(data)); }
  remove(id: number) {
    if (confirm('Delete this record?')) this.service.delete(id).subscribe(() => this.load());
  }
}
