import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductsService, Product } from '../products.service';
import { AccountingService, AccountingSummary } from '../accounting.service';
import { SalesService } from '../sales.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  totalProducts = 0;
  totalSales = 0;
  totalExpenses = 0;
  netProfit = 0;
  lowStockProducts: Product[] = [];

  constructor(
    private productsService: ProductsService,
    private accountingService: AccountingService,
    private salesService: SalesService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.productsService.getProducts().subscribe(products => {
      this.totalProducts = products.length;
      this.lowStockProducts = products.filter(p => p.stock_quantity < 10);
    });

    this.accountingService.getSummary().subscribe(summary => {
      this.totalSales = summary.total_income;
      this.totalExpenses = summary.total_expenses;
      this.netProfit = summary.net_profit;
    });
  }
}
