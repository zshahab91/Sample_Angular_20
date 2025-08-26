import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly API_URL = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Example: get tote contents by barcode
  getToteContents(barcode: string): Observable<any> {
    return this.http.get(`${this.API_URL}/tote/${barcode}/contents`);
  }

  // Example: complete tote
  completeTote(barcode: string, data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/tote/${barcode}/complete`, data);
  }

  // Example: report issue
  reportIssue(barcode: string, issue: any): Observable<any> {
    return this.http.post(`${this.API_URL}/tote/${barcode}/report-issue`, issue);
  }
}
