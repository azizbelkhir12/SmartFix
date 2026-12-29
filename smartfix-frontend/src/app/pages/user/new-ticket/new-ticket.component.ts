import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Category } from '../../../models/category.model';
import { CategoryService } from '../../../services/category.service';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { TicketService } from '../../../services/ticket.service';

import {
  ApiPriority,
  CreateTicketRequest,
} from '../../../models/ticket-api.model';

@Component({
  selector: 'app-new-ticket',
  standalone: false,
  templateUrl: './new-ticket.component.html',
  styleUrl: './new-ticket.component.css',
})
export class NewTicketComponent implements OnInit {
  private fb = inject(FormBuilder);

  submitted = false;
  message = '';

  private categoryService = inject(CategoryService);

  categories: Category[] = [];

  private ticketService = inject(TicketService);
  private router = inject(Router);

  isSubmitting = false;
  submitError = '';

  categoriesLoading = true;
  categoriesError = '';

  priorities = ['Low', 'Medium', 'High', 'Urgent'];

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoriesLoading = true;
    this.categoriesError = '';

    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        this.categoriesLoading = false;
      },

      error: () => {
        this.categoriesLoading = false;
        this.categoriesError = 'Unable to load categories.';
      },
    });
  }

  ticketForm = this.fb.nonNullable.group({
    subject: [
      '',
      [
        Validators.required,
        Validators.maxLength(150),
        Validators.pattern(/\S/),
      ],
    ],

    category: ['', Validators.required],

    priority: ['Medium', Validators.required],

    description: [
      '',
      [
        Validators.required,
        Validators.maxLength(5000),
        Validators.pattern(/\S/),
      ],
    ],
  });

  get descriptionLength(): number {
    return this.ticketForm.controls.description.value.length;
  }

  isInvalid(field: keyof typeof this.ticketForm.controls): boolean {
    const control = this.ticketForm.controls[field];

    return control.invalid && (control.touched || this.submitted);
  }

  submit(): void {
    if (this.isSubmitting) {
      return;
    }

    this.submitError = '';

    this.ticketForm.markAllAsTouched();

    if (this.ticketForm.invalid) {
      return;
    }

    const values = this.ticketForm.getRawValue();

    const request: CreateTicketRequest = {
      title: values.subject.trim(),
      description: values.description.trim(),
      categoryId: Number(values.category),
      priority: values.priority.toUpperCase() as ApiPriority,
    };

    this.isSubmitting = true;

    this.ticketService
      .createTicket(request)
      .pipe(
        finalize(() => {
          this.isSubmitting = false;
        }),
      )
      .subscribe({
        next: () => {
          this.router.navigate(['/user/tickets']);
        },

        error: (error) => {
          switch (error.status) {
            case 400:
              this.submitError = 'Please verify your ticket information.';
              break;

            case 401:
              this.submitError =
                'Your session has expired. Please log in again.';
              break;

            case 403:
              this.submitError = 'You are not authorized to create tickets.';
              break;

            case 404:
              this.submitError = 'The selected category no longer exists.';
              break;

            default:
              this.submitError =
                'Unable to create your ticket. Please try again.';
          }
        },
      });
  }
}
