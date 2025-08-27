import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IRes, ReportIssueState, ToteResponse } from '../interface/teto';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly API_URL = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Example: get tote contents by barcode
  getToteContents(barcode: string): Observable<ToteResponse> {
    return this.http.get<ToteResponse>(`${this.API_URL}/tote/${barcode}/contents`);
  }

  // Example: complete tote
  completeTote(barcode: string): Observable<IRes> {
    return this.http.post<IRes>(`${this.API_URL}/tote/${barcode}/complete`, null);
  }

  // Example: report issue
  reportIssue(barcode: string, issue: ReportIssueState): Observable<IRes> {
    return this.http.post<IRes>(`${this.API_URL}/tote/${barcode}/report-issue`, issue);
  }
}
