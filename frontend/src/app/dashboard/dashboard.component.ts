import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ProductsService, Product } from '../products.service';
import { AccountingService, AccountingSummary } from '../accounting.service';
import { Sale, SalesService } from '../sales.service';

interface MetricCard {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  trend?: string;
  route?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatListModule,
    MatChipsModule,
    MatTooltipModule,
    BaseChartDirective
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  totalProducts = 0;
  totalSales = 0;
  totalExpenses = 0;
  netProfit = 0;
  lowStockProducts: Product[] = [];
  metrics: MetricCard[] = [];

  // Day selection for chart
  selectedDayIndex: number = 0; // 0 = today, 1 = yesterday, etc.
  last7Days: { label: string; date: Date }[] = [];
  allSales: Sale[] = []; // Store all sales data

  salesChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [{
      label: 'Hourly Sales',
      data: [],
      borderColor: '#3f51b5',
      backgroundColor: 'rgba(63, 81, 181, 0.2)',
      tension: 0.4,
      fill: true,
      pointRadius: 6,
      pointHoverRadius: 8,
      pointBackgroundColor: '#3f51b5',
      pointBorderColor: '#fff',
      pointBorderWidth: 2
    }]
  };

  salesChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: {
          size: 14,
          weight: 'bold'
        },
        bodyFont: {
          size: 13
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => '$' + value.toLocaleString()
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    },
    animation: {
      duration: 750,
      easing: 'easeInOutQuart'
    }
  };

  financialChartData: ChartConfiguration['data'] = {
    labels: ['Sales', 'Expenses', 'Net Profit'],
    datasets: [{
      label: 'Financial Overview',
      data: [0, 0, 0],
      backgroundColor: [
        'rgba(76, 175, 80, 0.7)',
        'rgba(244, 67, 54, 0.7)',
        'rgba(33, 150, 243, 0.7)'
      ],
      borderColor: [
        'rgb(76, 175, 80)',
        'rgb(244, 67, 54)',
        'rgb(33, 150, 243)'
      ],
      borderWidth: 2
    }]
  };

  financialChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.parsed.y ?? 0;
            return `${context.label}: $${value.toLocaleString()}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => '$' + value.toLocaleString()
        }
      }
    }
  };

  constructor(
    private productsService: ProductsService,
    private accountingService: AccountingService,
    private salesService: SalesService
  ) {}

  ngOnInit(): void {
    this.generateLast7Days();
    this.loadDashboardData();
  }

  generateLast7Days(): void {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      let label = '';
      if (i === 0) {
        label = 'Today';
      } else if (i === 1) {
        label = 'Yesterday';
      } else {
        label = `${days[date.getDay()]} (${date.getMonth() + 1}/${date.getDate()})`;
      }

      this.last7Days.push({ label, date });
    }
  }

  loadDashboardData(): void {
    this.productsService.getProducts().subscribe(products => {
      this.totalProducts = products.length;
      this.lowStockProducts = products.filter(p => p.stock_quantity < 10);
      this.updateMetrics();
    });

    this.accountingService.getSummary().subscribe(summary => {
      this.totalSales = summary.total_income;
      this.totalExpenses = summary.total_expenses;
      this.netProfit = summary.net_profit;
      this.updateMetrics();
      this.updateFinancialChart();
    });

    this.loadSalesChartData();
  }

  updateMetrics(): void {
    const profitMargin = this.totalSales > 0
      ? ((this.netProfit / this.totalSales) * 100).toFixed(1)
      : '0';

    this.metrics = [
      {
        title: 'Total Sales',
        value: `$${this.totalSales.toLocaleString()}`,
        icon: 'trending_up',
        color: 'primary',
        trend: `${profitMargin}% margin`,
        route: '/sales'
      },
      {
        title: 'Total Expenses',
        value: `$${this.totalExpenses.toLocaleString()}`,
        icon: 'payments',
        color: 'warn',
        route: '/accounting'
      },
      {
        title: 'Net Profit',
        value: `$${this.netProfit.toLocaleString()}`,
        icon: 'account_balance',
        color: this.netProfit >= 0 ? 'accent' : 'warn',
        trend: this.netProfit >= 0 ? 'Positive' : 'Negative',
        route: '/reports'
      },
      {
        title: 'Low Stock Items',
        value: this.lowStockProducts.length,
        icon: 'inventory_2',
        color: this.lowStockProducts.length > 0 ? 'warn' : 'primary',
        trend: this.lowStockProducts.length > 0 ? 'Alert!' : 'Good',
        route: '/products'
      }
    ];
  }

  updateFinancialChart(): void {
    this.financialChartData = {
      ...this.financialChartData,
      datasets: [{
        ...this.financialChartData.datasets[0],
        data: [this.totalSales, this.totalExpenses, this.netProfit]
      }]
    };
  }

  loadSalesChartData(): void {
    this.salesService.getSales().subscribe(sales => {
      this.allSales = sales;
      this.updateChartForSelectedDay();
    });
  }

  onDaySelected(index: number): void {
    this.selectedDayIndex = index;
    this.updateChartForSelectedDay();
  }

  updateChartForSelectedDay(): void {
    const selectedDate = this.last7Days[this.selectedDayIndex].date;
    const hourlySales = this.groupSalesByHour(this.allSales, selectedDate);

    this.salesChartData = {
      ...this.salesChartData,
      labels: Object.keys(hourlySales),
      datasets: [{
        ...this.salesChartData.datasets[0],
        data: Object.values(hourlySales)
      }]
    };
  }

  private groupSalesByHour(sales: Sale[], targetDate: Date): { [key: string]: number } {
    const hourlyData: { [key: string]: number } = {};

    // Set target date to midnight for comparison
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    // Initialize all hours to 0
    for (let h = 0; h < 24; h++) {
      const label = `${h.toString().padStart(2, '0')}:00`;
      hourlyData[label] = 0;
    }

    // Filter sales for selected day and group by hour
    sales.forEach(sale => {
      if (!sale.date) return;

      const saleDate = new Date(sale.date);
      if (isNaN(saleDate.getTime())) return;

      // Check if sale is from the selected day
      if (saleDate >= startOfDay && saleDate < endOfDay) {
        const hour = saleDate.getHours();
        const label = `${hour.toString().padStart(2, '0')}:00`;
        hourlyData[label] += sale.total_amount;
      }
    });

    return hourlyData;
  }

  getDayAbbreviation(date: Date): string {
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return days[date.getDay()];
  }

  formatDate(date: Date): string {
    if (!date) return '';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  }
}
