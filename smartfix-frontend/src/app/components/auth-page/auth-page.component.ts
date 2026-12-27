import { Component, Input, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs/internal/operators/finalize';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-auth-page',
  standalone: false,
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.css',
})
export class AuthPageComponent {
  private readonly fb = inject(FormBuilder);

  @Input()
  set signup(value: boolean) {
    this.isSignup = value;
    this.configureValidators();
  }

  get signup(): boolean {
    return this.isSignup;
  }

  private isSignup = false;

  visible = false;
  confirmVisible = false;
  submitted = false;
  success = false;

  forgotOpen = false;
  termsOpen = false;

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  loading = false;
  serverError = '';

  readonly currentYear = new Date().getFullYear();

  readonly authForm = this.fb.nonNullable.group({
    firstName: [''],
    lastName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    confirmPassword: [''],
    terms: [false],
    remember: [false],
  });

  constructor() {
    this.configureValidators();

    this.authForm.valueChanges.subscribe(() => {
      this.success = false;
      this.serverError = '';
    });
  }

  private configureValidators(): void {
    const controls = this.authForm.controls;

    if (this.signup) {
      controls.firstName.setValidators([Validators.required]);

      controls.lastName.setValidators([Validators.required]);

      controls.password.setValidators([
        Validators.required,
        Validators.minLength(8),
      ]);

      controls.confirmPassword.setValidators([Validators.required]);

      controls.terms.setValidators([Validators.requiredTrue]);

      this.authForm.setValidators(passwordsMatch);
    } else {
      controls.firstName.clearValidators();
      controls.lastName.clearValidators();

      controls.password.setValidators([Validators.required]);

      controls.confirmPassword.clearValidators();
      controls.terms.clearValidators();

      this.authForm.clearValidators();
    }

    Object.values(controls).forEach((control) => {
      control.updateValueAndValidity({
        emitEvent: false,
        onlySelf: true,
      });
    });

    this.authForm.updateValueAndValidity({
      emitEvent: false,
    });
  }

  getError(field: keyof typeof this.authForm.controls): string {
    const control = this.authForm.controls[field];

    if (!control.touched && !this.submitted) {
      return '';
    }

    if (control.hasError('required')) {
      const messages: Record<string, string> = {
        firstName: 'First name is required.',
        lastName: 'Last name is required.',
        email: 'Email address is required.',
        password: 'Password is required.',
        confirmPassword: 'Please confirm your password.',
        terms: 'You must accept the terms and conditions.',
      };

      return messages[field] || 'This field is required.';
    }

    if (control.hasError('email')) {
      return 'Please enter a valid email address.';
    }

    if (control.hasError('minlength')) {
      return 'Password must contain at least 8 characters.';
    }

    if (
      field === 'confirmPassword' &&
      this.signup &&
      this.authForm.hasError('passwordMismatch')
    ) {
      return 'Passwords do not match.';
    }

    return '';
  }

  togglePassword(): void {
    this.visible = !this.visible;
  }

  toggleConfirmPassword(): void {
    this.confirmVisible = !this.confirmVisible;
  }

  submit(): void {
    if (this.loading) {
      return;
    }

    this.submitted = true;
    this.success = false;
    this.serverError = '';

    this.authForm.markAllAsTouched();

    if (this.authForm.invalid) {
      return;
    }

    const values = this.authForm.getRawValue();

    this.loading = true;

    const request$ = this.signup
      ? this.authService.register({
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          password: values.password,
          confirmPassword: values.confirmPassword,
          terms: values.terms,
        })
      : this.authService.login({
          email: values.email,
          password: values.password,
        });

    request$
      .pipe(
        finalize(() => {
          this.loading = false;
        }),
      )
      .subscribe({
        next: () => {
          this.success = true;

          // Temporary destination until dashboards exist.
          this.router.navigate(['/']);
        },

        error: (error: HttpErrorResponse) => {
          this.handleAuthError(error);
        },
      });
  }

  private handleAuthError(error: HttpErrorResponse): void {
    switch (error.status) {
      case 0:
        this.serverError = 'Unable to connect to the server. Please try again.';
        break;

      case 400:
        this.serverError = 'Invalid information. Please check your fields.';
        break;

      case 401:
        this.serverError = 'Invalid email or password.';
        break;

      case 403:
        this.serverError = 'Access denied.';
        break;

      case 409:
        this.serverError = 'This email address is already registered.';
        break;

      default:
        this.serverError = 'Something went wrong. Please try again.';
    }
  }

  openForgotPassword(): void {
    this.forgotOpen = true;
  }

  closeForgotPassword(): void {
    this.forgotOpen = false;
  }

  openTerms(): void {
    this.termsOpen = true;
  }

  closeTerms(): void {
    this.termsOpen = false;
  }
}
