import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AccountingService, Expense, AccountingSummary } from '../accounting.service';

@Component({
  selector: 'app-accounting',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './accounting.component.html',
  styleUrl: './accounting.component.css'
})
export class AccountingComponent implements OnInit {
  summary: AccountingSummary | null = null;
  income: any[] = [];
  expenses: Expense[] = [];
  newExpense: Omit<Expense, 'id'> = { category: '', description: '', amount: 0, date: new Date().toISOString().split('T')[0] };
  editingExpense: Expense | null = null;

  constructor(private accountingService: AccountingService) {}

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
    this.accountingService.createExpense(this.newExpense).subscribe(expense => {
      this.expenses.push(expense);
      this.newExpense = { category: '', description: '', amount: 0, date: new Date().toISOString().split('T')[0] };
      this.loadSummary(); // Refresh summary
    });
  }

  editExpense(expense: Expense): void {
    this.editingExpense = { ...expense };
  }

  saveEdit(): void {
    if (this.editingExpense && this.editingExpense.id) {
      this.accountingService.updateExpense(this.editingExpense.id, this.editingExpense).subscribe(updated => {
        const index = this.expenses.findIndex(e => e.id === updated.id);
        if (index !== -1) {
          this.expenses[index] = updated;
        }
        this.editingExpense = null;
        this.loadSummary();
      });
    }
  }

  cancelEdit(): void {
    this.editingExpense = null;
  }

  deleteExpense(id: number): void {
    this.accountingService.deleteExpense(id).subscribe(() => {
      this.expenses = this.expenses.filter(e => e.id !== id);
      this.loadSummary();
    });
  }
}
