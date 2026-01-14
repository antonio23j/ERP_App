import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { AccountingService, Expense, AccountingSummary } from '../accounting.service';
import {RouterModule} from "@angular/router";

@Component({
  selector: 'app-accounting',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatTableModule,
    MatChipsModule,
    MatToolbarModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatTabsModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './accounting.component.html',
  styleUrl: './accounting.component.css'
})
export class AccountingComponent implements OnInit {
  summary: AccountingSummary | null = null;
  income: any[] = [];
  expenses: Expense[] = [];
  editingExpense: Expense | null = null;

  newExpense: Omit<Expense, 'id'> = {
    category: '',
    description: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0]
  };

  incomeColumns: string[] = ['id', 'customer', 'date', 'amount'];
  expenseColumns: string[] = ['id', 'category', 'description', 'amount', 'date', 'actions'];

  constructor(
    private accountingService: AccountingService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadSummary();
    this.loadIncome();
    this.loadExpenses();
  }

  loadSummary(): void {
    this.accountingService.getSummary().subscribe(summary => {
      this.summary = summary;
    });
  }

  loadIncome(): void {
    this.accountingService.getIncome().subscribe(income => {
      this.income = income;
    });
  }

  loadExpenses(): void {
    this.accountingService.getExpenses().subscribe(expenses => {
      this.expenses = expenses;
    });
  }

  addExpense(): void {
    this.accountingService.createExpense(this.newExpense).subscribe({
      next: (expense) => {
        // Create new array reference for change detection
        this.expenses = [...this.expenses, expense];
        this.resetForm();
        this.loadSummary(); // Refresh summary
        this.showNotification('Expense added successfully!');
      },
      error: (error) => {
        this.showNotification('Error adding expense', 'error');
        console.error('Error adding expense:', error);
      }
    });
  }

  editExpense(expense: Expense): void {
    this.editingExpense = { ...expense };
  }

  saveEdit(): void {
    if (this.editingExpense && this.editingExpense.id) {
      this.accountingService.updateExpense(this.editingExpense.id, this.editingExpense).subscribe({
        next: (updated) => {
          const index = this.expenses.findIndex(e => e.id === updated.id);
          if (index !== -1) {
            // Create new array reference for change detection
            this.expenses = [
              ...this.expenses.slice(0, index),
              updated,
              ...this.expenses.slice(index + 1)
            ];
          }
          this.editingExpense = null;
          this.loadSummary();
          this.showNotification('Expense updated successfully!');
        },
        error: (error) => {
          this.showNotification('Error updating expense', 'error');
          console.error('Error updating expense:', error);
        }
      });
    }
  }

  cancelEdit(): void {
    this.editingExpense = null;
  }

  deleteExpense(id: number): void {
    if (confirm('Are you sure you want to delete this expense?')) {
      this.accountingService.deleteExpense(id).subscribe({
        next: () => {
          this.expenses = this.expenses.filter(e => e.id !== id);
          this.loadSummary();
          this.showNotification('Expense deleted successfully!');
        },
        error: (error) => {
          this.showNotification('Error deleting expense', 'error');
          console.error('Error deleting expense:', error);
        }
      });
    }
  }

  resetForm(): void {
    this.newExpense = {
      category: '',
      description: '',
      amount: 0,
      date: new Date().toISOString().split('T')[0]
    };
  }

  getProfitStatus(): string {
    if (!this.summary) return 'neutral';
    return this.summary.net_profit >= 0 ? 'profit' : 'loss';
  }

  private showNotification(message: string, type: 'success' | 'error' = 'success'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: type === 'error' ? ['error-snackbar'] : ['success-snackbar']
    });
  }

  protected readonly Math = Math;
}
