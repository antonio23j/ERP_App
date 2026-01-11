import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SaleItem {
  product_id: number;
  quantity: number;
}

export interface Sale {
  id?: number;
  customer_id: number;
  total_amount: number;
  date: string;
  customer?: any;
  items?: any[];
}

export interface SaleCreate {
  customer_id: number;
  items: SaleItem[];
}

@Injectable({
  providedIn: 'root'
})
export class SalesService {
  private apiUrl = 'http://localhost:8000/sales';

  constructor(private http: HttpClient) { }

  getSales(): Observable<Sale[]> {
    return this.http.get<Sale[]>(this.apiUrl);
  }

  createSale(sale: SaleCreate): Observable<Sale> {
    return this.http.post<Sale>(this.apiUrl, sale);
  }

  deleteSale(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
