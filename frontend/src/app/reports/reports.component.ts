import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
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
import { MatDividerModule } from '@angular/material/divider';
import { SalesService } from '../sales.service';
import { AccountingService, Expense } from '../accounting.service';

@Component({
  selector: 'app-reports',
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
    MatNativeDateModule,
    MatDividerModule
  ],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit {
  sales: any[] = [];
  expenses: Expense[] = [];
  startDate: string = '';
  endDate: string = '';

  salesColumns: string[] = ['id', 'customer', 'date', 'amount'];
  expensesColumns: string[] = ['id', 'category', 'description', 'amount', 'date'];

  constructor(
    private salesService: SalesService,
    private accountingService: AccountingService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadReports();
    this.setDefaultDates();
  }

  setDefaultDates(): void {
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    this.startDate = firstDayOfMonth.toISOString().split('T')[0];
    this.endDate = today.toISOString().split('T')[0];
  }

  loadReports(): void {
    this.salesService.getSales().subscribe(sales => {
      this.sales = sales;
    });

    this.accountingService.getExpenses().subscribe(expenses => {
      this.expenses = expenses;
    });
  }

  getFilteredSales() {
    if (!this.startDate || !this.endDate) return this.sales;
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    end.setHours(23, 59, 59, 999); // Include the entire end date

    return this.sales.filter(sale => {
      const saleDate = new Date(sale.date);
      return saleDate >= start && saleDate <= end;
    });
  }

  getFilteredExpenses() {
    if (!this.startDate || !this.endDate) return this.expenses;
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    end.setHours(23, 59, 59, 999);

    return this.expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= start && expenseDate <= end;
    });
  }

  getTotalSales() {
    return this.getFilteredSales().reduce((total, sale) => total + sale.total_amount, 0);
  }

  getTotalExpenses() {
    return this.getFilteredExpenses().reduce((total, expense) => total + expense.amount, 0);
  }

  getNetProfit() {
    return this.getTotalSales() - this.getTotalExpenses();
  }

  clearFilters(): void {
    this.startDate = '';
    this.endDate = '';
    this.showNotification('Filters cleared');
  }

  exportReport() {
    const report = {
      dateRange: {
        start: this.startDate,
        end: this.endDate
      },
      summary: {
        totalSales: this.getTotalSales(),
        totalExpenses: this.getTotalExpenses(),
        netProfit: this.getNetProfit()
      },
      sales: this.getFilteredSales(),
      expenses: this.getFilteredExpenses()
    };

    // Convert to JSON and create downloadable file
    const dataStr = JSON.stringify(report, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `report_${this.startDate}_to_${this.endDate}.json`;
    link.click();
    URL.revokeObjectURL(url);

    this.showNotification('Report exported successfully!');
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
