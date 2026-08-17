import { describe, it, expect } from 'vitest';
import { validateCheckout } from '../src/lib/validators/checkout';
import { validateContactForm } from '../src/lib/validators/contact-form';

describe('Form Validation Utilities', () => {
  describe('validateCheckout', () => {
    it('validates a complete and correct checkout payload', () => {
      const validPayload = {
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
        address: '123 Main Street',
        city: 'Metropolis',
        postalCode: '12345',
        country: 'US',
        paymentMethod: 'card' as const,
      };

      const result = validateCheckout(validPayload);
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
      expect(result.sanitizedData).toEqual(validPayload);
    });

    it('returns error messages for invalid and missing checkout fields', () => {
      const invalidPayload = {
        email: 'invalid-email',
        firstName: 'J',
        lastName: '',
        address: '123',
        city: '',
        postalCode: '',
        country: '',
      };

      const result = validateCheckout(invalidPayload);
      expect(result.isValid).toBe(false);
      expect(result.errors.email).toBe('Please enter a valid email address.');
      expect(result.errors.firstName).toBe('First name must be at least 2 characters.');
      expect(result.errors.lastName).toBe('Last name must be at least 2 characters.');
      expect(result.errors.address).toBe('Please enter a valid street address.');
      expect(result.errors.city).toBe('City is required.');
      expect(result.errors.postalCode).toBe('Postal code is required.');
      expect(result.errors.country).toBe('Country selection is required.');
    });
  });

  describe('validateContactForm', () => {
    it('validates a valid contact form submission', () => {
      const payload = {
        name: 'Alice Smith',
        email: 'alice@example.com',
        message: 'Hello, I would like to inquire about your services.',
      };

      const result = validateContactForm(payload);
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
      expect(result.sanitizedData).toEqual(payload);
    });

    it('flags short messages and invalid email addresses', () => {
      const payload = {
        name: 'A',
        email: 'not-an-email',
        message: 'Short',
      };

      const result = validateContactForm(payload);
      expect(result.isValid).toBe(false);
      expect(result.errors.name).toBe('Name must be at least 2 characters long.');
      expect(result.errors.email).toBe('Please enter a valid email address.');
      expect(result.errors.message).toBe('Message must be at least 10 characters long.');
    });
  });
});
