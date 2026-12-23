import { DatePipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { BloodGroupPipe } from '../pipes/blood-group.pipe';

export const UI = [DatePipe, RouterLink, ReactiveFormsModule, MatButtonModule, MatCheckboxModule,
  MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule, BloodGroupPipe] as const;
