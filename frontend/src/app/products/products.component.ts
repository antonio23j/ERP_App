import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductsService, Product } from '../products.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  newProduct: Omit<Product, 'id'> = { name: '', description: '', price: 0, stock_quantity: 0, category: '' };
  editingProduct: Product | null = null;

  constructor(private productsService: ProductsService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.productsService.getProducts().subscribe(products => {
      this.products = products;
    });
  }

  addProduct(): void {
    this.productsService.createProduct(this.newProduct).subscribe(product => {
      this.products.push(product);
      this.newProduct = { name: '', description: '', price: 0, stock_quantity: 0, category: '' };
    });
  }

  editProduct(product: Product): void {
    this.editingProduct = { ...product };
  }

  saveEdit(): void {
    if (this.editingProduct && this.editingProduct.id) {
      this.productsService.updateProduct(this.editingProduct.id, this.editingProduct).subscribe(updated => {
        const index = this.products.findIndex(p => p.id === updated.id);
        if (index !== -1) {
          this.products[index] = updated;
        }
        this.editingProduct = null;
      });
    }
  }

  cancelEdit(): void {
    this.editingProduct = null;
  }

  deleteProduct(id: number): void {
    this.productsService.deleteProduct(id).subscribe(() => {
      this.products = this.products.filter(p => p.id !== id);
    });
  }
}
