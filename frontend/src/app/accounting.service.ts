import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Expense {
  id?: number;
  category: string;
  description: string;
  amount: number;
  date: string;
}

export interface AccountingSummary {
  total_income: number;
  total_expenses: number;
  net_profit: number;
}

@Injectable({
  providedIn: 'root'
})
export class AccountingService {
  private apiUrl = 'http://localhost:8000/accounting';

  constructor(private http: HttpClient) { }

  getSummary(): Observable<AccountingSummary> {
    return this.http.get<AccountingSummary>(`${this.apiUrl}/summary`);
  }

  getIncome(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/income`);
  }

  getExpenses(): Observable<Expense[]> {
    return this.http.get<Expense[]>(`${this.apiUrl}/expenses`);
  }

  createExpense(expense: Omit<Expense, 'id'>): Observable<Expense> {
    return this.http.post<Expense>(`${this.apiUrl}/expenses`, expense);
  }

  updateExpense(id: number, expense: Partial<Expense>): Observable<Expense> {
    return this.http.put<Expense>(`${this.apiUrl}/expenses/${id}`, expense);
  }

  deleteExpense(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/expenses/${id}`);
  }
}
