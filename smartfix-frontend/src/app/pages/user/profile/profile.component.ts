import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';

import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: false,
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  profileSubmitted = false;
  passwordSubmitted = false;

  showPasswords = false;

  profileMessage = '';
  passwordMessage = '';

  profileForm = this.fb.nonNullable.group({

    firstName: ['', [
      Validators.required,
      Validators.pattern(/\S/)
    ]],

    lastName: ['', [
      Validators.required,
      Validators.pattern(/\S/)
    ]],

    email: ['', [
      Validators.required,
      Validators.email
    ]],

    role: ['']

  });

  passwordForm = this.fb.nonNullable.group({

    current: ['', Validators.required],

    password: ['', [
      Validators.required,
      Validators.minLength(8)
    ]],

    confirm: ['', Validators.required]

  }, {
    validators: this.passwordMatchValidator
  });

  ngOnInit(): void {

    const user = this.authService.getCurrentUser();

    if (user) {

      this.profileForm.patchValue({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      });

    }
  }

  get profile() {
    return this.authService.getCurrentUser();
  }

  get initials(): string {

    const first = this.profile?.firstName ?? '';
    const last = this.profile?.lastName ?? '';

    return (
      first.charAt(0) + last.charAt(0)
    ).toUpperCase();
  }

  get fullName(): string {

    return [
      this.profile?.firstName,
      this.profile?.lastName
    ].filter(Boolean).join(' ');
  }

  passwordMatchValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    const password = control.get('password')?.value;
    const confirm = control.get('confirm')?.value;

    return password === confirm
      ? null
      : { passwordMismatch: true };
  }

  isProfileInvalid(
    field: keyof typeof this.profileForm.controls
  ): boolean {

    const control = this.profileForm.controls[field];

    return control.invalid &&
      (control.touched || this.profileSubmitted);
  }

  isPasswordInvalid(
    field: keyof typeof this.passwordForm.controls
  ): boolean {

    const control = this.passwordForm.controls[field];

    return control.invalid &&
      (control.touched || this.passwordSubmitted);
  }

  get passwordMismatch(): boolean {

    return this.passwordForm.hasError('passwordMismatch') &&
      (
        this.passwordForm.controls.confirm.touched ||
        this.passwordSubmitted
      );
  }

  togglePasswords(): void {
    this.showPasswords = !this.showPasswords;
  }

  saveProfile(): void {

    this.profileSubmitted = true;
    this.profileMessage = '';

    if (this.profileForm.invalid) {

      this.profileForm.markAllAsTouched();
      return;

    }

    // Backend profile update will be connected later.

    this.profileMessage =
      'Information validated. Profile update is not connected yet.';
  }

  updatePassword(): void {

    this.passwordSubmitted = true;
    this.passwordMessage = '';

    if (this.passwordForm.invalid) {

      this.passwordForm.markAllAsTouched();
      return;

    }

    // Backend password update will be connected later.

    this.passwordMessage =
      'Password validation passed. No password has been changed.';

    this.passwordForm.reset();
    this.passwordSubmitted = false;
    this.showPasswords = false;
  }
}
