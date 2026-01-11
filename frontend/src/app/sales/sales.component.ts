import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SalesService, Sale, SaleCreate, SaleItem } from '../sales.service';
import { CustomersService, Customer } from '../customers.service';
import { ProductsService, Product } from '../products.service';

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sales.component.html',
  styleUrl: './sales.component.css'
})
export class SalesComponent implements OnInit {
  customers: Customer[] = [];
  products: Product[] = [];
  sales: Sale[] = [];
  selectedCustomerId: string = '';
  cartItems: { product: Product; quantity: number }[] = [];
  selectedProductId: string = '';
  quantity: number = 1;

  constructor(
    private salesService: SalesService,
    private customersService: CustomersService,
    private productsService: ProductsService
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
      alert('Insufficient stock!');
      return;
    }

    const existing = this.cartItems.find(item => item.product.id === productId);
    if (existing) {
      existing.quantity += this.quantity;
    } else {
      this.cartItems.push({ product, quantity: this.quantity });
    }

    this.selectedProductId = '';
    this.quantity = 1;
  }

  removeFromCart(index: number): void {
    this.cartItems.splice(index, 1);
  }

  getTotal(): number {
    return this.cartItems.reduce((total, item) => total + (item.product.price * item.quantity), 0);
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
        this.sales.unshift(newSale);
        this.selectedCustomerId = '';
        this.cartItems = [];
        alert('Sale created successfully!');
      },
      error: (error) => {
        console.error('Error creating sale:', error);
        alert('Error creating sale. Please try again.');
      }
    });
  }

  deleteSale(id: number): void {
    if (confirm('Are you sure you want to delete this sale?')) {
      this.salesService.deleteSale(id).subscribe({
        next: () => {
          this.sales = this.sales.filter(s => s.id !== id);
        },
        error: (error) => {
          console.error('Error deleting sale:', error);
          alert('Error deleting sale. Please try again.');
        }
      });
    }
  }
}
