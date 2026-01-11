import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomersService, Customer } from '../customers.service';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customers.component.html',
  styleUrl: './customers.component.css'
})
export class CustomersComponent implements OnInit {
  customers: Customer[] = [];
  newCustomer: Omit<Customer, 'id'> = { name: '', email: '', phone: '', address: '' };
  editingCustomer: Customer | null = null;

  constructor(private customersService: CustomersService) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.customersService.getCustomers().subscribe(customers => {
      this.customers = customers;
    });
  }

  addCustomer(): void {
    this.customersService.createCustomer(this.newCustomer).subscribe(customer => {
      this.customers.push(customer);
      this.newCustomer = { name: '', email: '', phone: '', address: '' };
    });
  }

  editCustomer(customer: Customer): void {
    this.editingCustomer = { ...customer };
  }

  saveEdit(): void {
    if (this.editingCustomer && this.editingCustomer.id) {
      this.customersService.updateCustomer(this.editingCustomer.id, this.editingCustomer).subscribe(updated => {
        const index = this.customers.findIndex(c => c.id === updated.id);
        if (index !== -1) {
          this.customers[index] = updated;
        }
        this.editingCustomer = null;
      });
    }
  }

  cancelEdit(): void {
    this.editingCustomer = null;
  }

  deleteCustomer(id: number): void {
    this.customersService.deleteCustomer(id).subscribe(() => {
      this.customers = this.customers.filter(c => c.id !== id);
    });
  }
}
