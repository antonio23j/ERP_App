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
import { CustomersService, Customer } from '../customers.service';
import {RouterModule} from "@angular/router";

@Component({
  selector: 'app-customers',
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
    MatTableModule,
    MatChipsModule,
    MatToolbarModule,
    MatSnackBarModule,
    MatTooltipModule
  ],
  templateUrl: './customers.component.html',
  styleUrl: './customers.component.css'
})
export class CustomersComponent implements OnInit {
  customers: Customer[] = [];
  editingCustomer: Customer | null = null;

  newCustomer: Omit<Customer, 'id'> = {
    name: '',
    email: '',
    phone: '',
    address: ''
  };

  displayedColumns: string[] = ['id', 'name', 'email', 'phone', 'address', 'actions'];

  constructor(
    private customersService: CustomersService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.customersService.getCustomers().subscribe(customers => {
      this.customers = customers;
    });
  }

  addCustomer(): void {
    this.customersService.createCustomer(this.newCustomer).subscribe({
      next: (customer) => {
        // Create new array reference to trigger change detection
        this.customers = [...this.customers, customer];
        this.resetForm();
        this.showNotification('Customer added successfully!');
      },
      error: (error) => {
        this.showNotification('Error adding customer', 'error');
        console.error('Error adding customer:', error);
      }
    });
  }

  editCustomer(customer: Customer): void {
    this.editingCustomer = { ...customer };
  }

  saveEdit(): void {
    if (this.editingCustomer && this.editingCustomer.id) {
      this.customersService.updateCustomer(this.editingCustomer.id, this.editingCustomer).subscribe({
        next: (updated) => {
          const index = this.customers.findIndex(c => c.id === updated.id);
          if (index !== -1) {
            // Create new array reference to trigger change detection
            this.customers = [
              ...this.customers.slice(0, index),
              updated,
              ...this.customers.slice(index + 1)
            ];
          }
          this.editingCustomer = null;
          this.showNotification('Customer updated successfully!');
        },
        error: (error) => {
          this.showNotification('Error updating customer', 'error');
          console.error('Error updating customer:', error);
        }
      });
    }
  }

  cancelEdit(): void {
    this.editingCustomer = null;
  }

  deleteCustomer(id: number): void {
    if (confirm('Are you sure you want to delete this customer?')) {
      this.customersService.deleteCustomer(id).subscribe({
        next: () => {
          this.customers = this.customers.filter(c => c.id !== id);
          this.showNotification('Customer deleted successfully!');
        },
        error: (error) => {
          this.showNotification('Error deleting customer', 'error');
          console.error('Error deleting customer:', error);
        }
      });
    }
  }

  resetForm(): void {
    this.newCustomer = {
      name: '',
      email: '',
      phone: '',
      address: ''
    };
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
