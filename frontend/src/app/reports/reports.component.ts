import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SalesService } from '../sales.service';
import { AccountingService, Expense } from '../accounting.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit {
  sales: any[] = [];
  expenses: Expense[] = [];
  startDate: string = '';
  endDate: string = '';

  constructor(
    private salesService: SalesService,
    private accountingService: AccountingService
  ) {}

  ngOnInit(): void {
    this.loadReports();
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
    return this.sales.filter(sale => {
      const saleDate = new Date(sale.date);
      return saleDate >= start && saleDate <= end;
    });
  }

  getFilteredExpenses() {
    if (!this.startDate || !this.endDate) return this.expenses;
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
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

  exportReport() {
    // Simple export to console for now
    console.log('Sales Report:', this.getFilteredSales());
    console.log('Expenses Report:', this.getFilteredExpenses());
    alert('Report exported to console!');
  }
}
