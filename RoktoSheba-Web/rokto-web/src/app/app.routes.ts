import { Routes } from '@angular/router';
import { DonorList } from './donors/donors-list';
import { DonorForm } from './donors/donors-form';
import { DonorDetails } from './donors/donors-details';
import { RequestList } from './requests/requests-list';
import { RequestForm } from './requests/requests-form';
import { RequestDetails } from './requests/requests-details';
import { DonationList } from './donations/donations-list';
import { DonationForm } from './donations/donations-form';
import { DonationDetails } from './donations/donations-details';

export const routes: Routes = [
  { path: 'donors', component: DonorList },
  { path: 'donors/new', component: DonorForm },
  { path: 'donors/:id', component: DonorDetails },
  { path: 'donors/:id/edit', component: DonorForm },
  { path: 'requests', component: RequestList },
  { path: 'requests/new', component: RequestForm },
  { path: 'requests/:id', component: RequestDetails },
  { path: 'requests/:id/edit', component: RequestForm },
  { path: 'donations', component: DonationList },
  { path: 'donations/new', component: DonationForm },
  { path: 'donations/:id', component: DonationDetails },
  { path: 'donations/:id/edit', component: DonationForm },
  { path: '**', redirectTo: 'donors' },
];
