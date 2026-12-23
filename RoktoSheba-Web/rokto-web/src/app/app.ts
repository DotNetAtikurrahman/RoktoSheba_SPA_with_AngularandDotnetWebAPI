import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, MatToolbarModule, MatButtonModule],
  template: `
    <mat-toolbar>
      <strong>RoktoSheba</strong>
      <a mat-button routerLink="/donors">Donors</a>
      <a mat-button routerLink="/requests">Requests</a>
      <a mat-button routerLink="/donations">Donations</a>
    </mat-toolbar>
    <main><router-outlet /></main>
  `,
})
export class App {}
