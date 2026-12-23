import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs';
import { BloodRequest, Donation, Donor, DonorView } from './models';

abstract class CrudService<T, TList = T> {
  protected http = inject(HttpClient);
  protected abstract url: string;

  getAll() { return this.http.get<TList[]>(this.url); }
  get(id: string | number) { return this.http.get<T>(`${this.url}/${id}`); }
  delete(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }

  save(value: object, photo: File | null, id?: string) {
    const data = new FormData();
    for (const [key, v] of Object.entries(value)) {
      if (v !== null && v !== '') data.append(key, String(v));
    }
    if (photo) data.append('photo', photo);
    return id ? this.http.put<T>(`${this.url}/${id}`, data) : this.http.post<T>(this.url, data);
  }
}

@Injectable({ providedIn: 'root' })
export class DonorService extends CrudService<Donor, DonorView> { protected url = '/api/donors'; }

@Injectable({ providedIn: 'root' })
export class RequestService extends CrudService<BloodRequest> {
  protected url = '/api/blood-requests';
  matches(id: string) { return this.http.get<DonorView[]>(`${this.url}/${id}/matches`); }
}

@Injectable({ providedIn: 'root' })
export class DonationService extends CrudService<Donation> { protected url = '/api/donations'; }

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snack = inject(MatSnackBar);
  return next(req).pipe(tap({
    error: (e: HttpErrorResponse) => {
      const fields = Object.values(e.error?.errors ?? {}).flat().join(' ');
      snack.open(e.error?.message || fields || 'Cannot reach the API. Is it running?', 'Close', { duration: 6000 });
    },
  }));
};
