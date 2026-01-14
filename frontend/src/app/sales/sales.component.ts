import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { SalesService, Sale, SaleCreate, SaleItem } from '../sales.service';
import { CustomersService, Customer } from '../customers.service';
import { ProductsService, Product } from '../products.service';
import {RouterModule} from "@angular/router";

interface CartItem {
  product: Product;
  quantity: number;
}

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTableModule,
    MatChipsModule,
    MatToolbarModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatBadgeModule,
    MatDividerModule,
    MatListModule
  ],
  templateUrl: './sales.component.html',
  styleUrl: './sales.component.css'
})
export class SalesComponent implements OnInit {
  customers: Customer[] = [];
  products: Product[] = [];
  sales: Sale[] = [];
  selectedCustomerId: string = '';
  cartItems: CartItem[] = [];
  selectedProductId: string = '';
  quantity: number = 1;

  displayedColumns: string[] = ['id', 'customer', 'date', 'total', 'actions'];

  constructor(
    private salesService: SalesService,
    private customersService: CustomersService,
    private productsService: ProductsService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
    this.loadProducts();
    this.loadSales();
  }

  loadCustomers(): void {
    this.customersService.getCustomers().subscribe(customers => {
      this.customers = customers;
    });
  }

  loadProducts(): void {
    this.productsService.getProducts().subscribe(products => {
      this.products = products;
    });
  }

  loadSales(): void {
    this.salesService.getSales().subscribe(sales => {
      this.sales = sales;
    });
  }

  addToCart(): void {
    const productId = parseInt(this.selectedProductId);
    if (!productId || this.quantity <= 0) return;

    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    if (product.stock_quantity < this.quantity) {
      this.showNotification('Insufficient stock available!', 'error');
      return;
    }

    const existing = this.cartItems.find(item => item.product.id === productId);
    if (existing) {
      const newQuantity = existing.quantity + this.quantity;
      if (product.stock_quantity < newQuantity) {
        this.showNotification('Not enough stock for this quantity!', 'error');
        return;
      }
      existing.quantity = newQuantity;
    } else {
      this.cartItems.push({ product, quantity: this.quantity });
    }

    this.selectedProductId = '';
    this.quantity = 1;
    this.showNotification('Product added to cart!');
  }

  removeFromCart(index: number): void {
    const item = this.cartItems[index];
    this.cartItems.splice(index, 1);
    this.showNotification(`${item.product.name} removed from cart`);
  }

  clearCart(): void {
    this.cartItems = [];
    this.showNotification('Cart cleared');
  }

  getTotal(): number {
    return this.cartItems.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  }

  getTotalItems(): number {
    return this.cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  createSale(): void {
    const customerId = parseInt(this.selectedCustomerId);
    if (!customerId || this.cartItems.length === 0) return;

    const sale: SaleCreate = {
      customer_id: customerId,
      items: this.cartItems.map(item => ({
        product_id: item.product.id!,
        quantity: item.quantity
      }))
    };

    this.salesService.createSale(sale).subscribe({
      next: (newSale) => {
        // Create new array reference for change detection
        this.sales = [newSale, ...this.sales];
        this.selectedCustomerId = '';
        this.cartItems = [];
        this.showNotification('Sale created successfully!');
      },
      error: (error) => {
        console.error('Error creating sale:', error);
        this.showNotification('Error creating sale. Please try again.', 'error');
      }
    });
  }

  deleteSale(id: number): void {
    if (confirm('Are you sure you want to delete this sale?')) {
      this.salesService.deleteSale(id).subscribe({
        next: () => {
          this.sales = this.sales.filter(s => s.id !== id);
          this.showNotification('Sale deleted successfully!');
        },
        error: (error) => {
          console.error('Error deleting sale:', error);
          this.showNotification('Error deleting sale. Please try again.', 'error');
        }
      });
    }
  }

  getCustomerName(customerId: number): string {
    const customer = this.customers.find(c => c.id === customerId);
    return customer ? customer.name : 'Unknown';
  }

  private showNotification(message: string, type: 'success' | 'error' = 'success'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: type === 'error' ? ['error-snackbar'] : ['success-snackbar']
    });
  }
}
