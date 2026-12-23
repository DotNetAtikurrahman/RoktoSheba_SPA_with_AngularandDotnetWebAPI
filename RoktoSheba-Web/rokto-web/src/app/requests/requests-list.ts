import { Component, inject, input, OnInit, signal } from '@angular/core';
import { BloodRequest } from '../core/models';
import { RequestService } from '../core/services';
import { UI } from '../core/ui';

@Component({
  selector: 'app-requests-list',
  imports: [UI],
  template: `
<div class="head"><h1>Blood requests</h1><a mat-flat-button routerLink="/requests/new">Add new</a></div>
<div class="wrap"><table mat-table [dataSource]="items()">
<ng-container matColumnDef="photo"><th mat-header-cell *matHeaderCellDef>Photo</th><td mat-cell *matCellDef="let x">@if (x.photoPath) { <img class="thumb" [src]="x.photoPath" alt=""> }</td></ng-container>
<ng-container matColumnDef="patient"><th mat-header-cell *matHeaderCellDef>Patient</th><td mat-cell *matCellDef="let x">{{ x.patientName }}</td></ng-container>
<ng-container matColumnDef="group"><th mat-header-cell *matHeaderCellDef>Group</th><td mat-cell *matCellDef="let x"><span class="group">{{ x.bloodGroup | bloodGroup }}</span></td></ng-container>
<ng-container matColumnDef="hospital"><th mat-header-cell *matHeaderCellDef>Hospital</th><td mat-cell *matCellDef="let x">{{ x.hospital }}</td></ng-container>
<ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef>Status</th><td mat-cell *matCellDef="let x">{{ x.status }}{{ x.isUrgent ? ' (urgent)' : '' }}</td></ng-container>
<ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th><td mat-cell *matCellDef="let x">
  <a mat-button [routerLink]="['/requests', x.id]">Details</a>
  <a mat-button [routerLink]="['/requests', x.id, 'edit']">Edit</a>
  <button mat-button (click)="remove(x.id)">Delete</button>
</td></ng-container>
<tr mat-header-row *matHeaderRowDef="columns"></tr><tr mat-row *matRowDef="let row; columns: columns"></tr>
</table></div>`,
})
export class RequestList implements OnInit {
  private service = inject(RequestService);
  items = signal<BloodRequest[]>([]);
  columns = ['photo', 'patient', 'group', 'hospital', 'status', 'actions'];

  ngOnInit() { this.load(); }
  load() { this.service.getAll().subscribe((data) => this.items.set(data)); }
  remove(id: number) {
    if (confirm('Delete this record?')) this.service.delete(id).subscribe(() => this.load());
  }
}
