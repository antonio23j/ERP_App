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
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProductsService, Product } from '../products.service';
import {MatTooltip} from "@angular/material/tooltip";
import {RouterLink} from "@angular/router";
import {RouterModule} from "@angular/router";

@Component({
  selector: 'app-products',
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
    MatDialogModule,
    MatSnackBarModule,
    MatTooltip,
    RouterLink
  ],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  editingProduct: Product | null = null;

  newProduct: Omit<Product, 'id'> = {
    name: '',
    description: '',
    price: 0,
    stock_quantity: 0,
    category: ''
  };

  displayedColumns: string[] = ['id', 'name', 'description', 'price', 'stock_quantity', 'category', 'actions'];

  constructor(
    private productsService: ProductsService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.productsService.getProducts().subscribe(products => {
      this.products = products;
    });
  }

  addProduct(): void {
    this.productsService.createProduct(this.newProduct).subscribe({
      next: (product) => {
        this.products = [...this.products, product];
        this.resetForm();
        this.showNotification('Product added successfully!');
      },
      error: (error) => {
        this.showNotification('Error adding product', 'error');
        console.error('Error adding product:', error);
      }
    });
  }

  editProduct(product: Product): void {
    this.editingProduct = { ...product };
  }

  saveEdit(): void {
    if (this.editingProduct && this.editingProduct.id) {
      this.productsService.updateProduct(this.editingProduct.id, this.editingProduct).subscribe({
        next: (updated) => {
          const index = this.products.findIndex(p => p.id === updated.id);
          if (index !== -1) {
            this.products[index] = updated;
          }
          this.editingProduct = null;
          this.showNotification('Product updated successfully!');
        },
        error: (error) => {
          this.showNotification('Error updating product', 'error');
          console.error('Error updating product:', error);
        }
      });
    }
  }

  cancelEdit(): void {
    this.editingProduct = null;
  }

  deleteProduct(id: number): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productsService.deleteProduct(id).subscribe({
        next: () => {
          this.products = this.products.filter(p => p.id !== id);
          this.showNotification('Product deleted successfully!');
        },
        error: (error) => {
          this.showNotification('Error deleting product', 'error');
          console.error('Error deleting product:', error);
        }
      });
    }
  }

  resetForm(): void {
    this.newProduct = {
      name: '',
      description: '',
      price: 0,
      stock_quantity: 0,
      category: ''
    };
  }

  getStockStatus(quantity: number): string {
    if (quantity === 0) return 'out-of-stock';
    if (quantity < 10) return 'low-stock';
    return 'in-stock';
  }

  getStockLabel(quantity: number): string {
    if (quantity === 0) return 'Out of Stock';
    if (quantity < 10) return 'Low Stock';
    return 'In Stock';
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
