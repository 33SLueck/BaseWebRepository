'use server';

import { headers } from 'next/headers';
import {
  ContactFormData,
  validateContactForm,
  createRateLimiter,
  sendContactNotification,
  sendContactConfirmation,
} from '@repo/ui';
import { prisma, isDbConfigured } from '@repo/db';

// Rate limit: 5 contact messages per minute per IP
const contactLimiter = createRateLimiter({ maxRequests: 5, windowMs: 60_000 });

export type ContactActionState =
  | {
      success: true;
      messageId: string;
      message: string;
    }
  | {
      success: false;
      error: string;
    };

export const submitContactAction = async (
  formData: Partial<ContactFormData>
): Promise<ContactActionState> => {
  try {
    // Rate limiting
    const headersList = await headers();
    const clientIp = headersList.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const { allowed } = contactLimiter.check(clientIp);
    if (!allowed) {
      return {
        success: false,
        error: 'Too many requests. Please wait a moment before trying again.',
      };
    }

    const validation = validateContactForm(formData);
    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0] || 'Please fix the form errors.';
      return {
        success: false,
        error: firstError,
      };
    }

    const data = validation.sanitizedData || (formData as ContactFormData);
    const messageId = `MSG-${Math.floor(100000 + Math.random() * 900000)}`;
    const subject = data.subject || 'Business Inquiry';

    // Persist to DB if configured
    if (isDbConfigured()) {
      try {
        await prisma.contactMessage.create({
          data: {
            id: messageId,
            name: data.name,
            email: data.email,
            subject,
            message: data.message,
            status: 'Unread',
          },
        });
      } catch (dbErr) {
        console.error('Failed to save business message to database:', dbErr);
      }
    }

    // Send emails (mock)
    const adminEmail = process.env.CONTACT_NOTIFICATION_EMAIL || 'enterprise@nexus-business.com';
    await sendContactNotification({
      adminEmail,
      senderName: data.name,
      senderEmail: data.email,
      subject,
      message: data.message,
    });
    await sendContactConfirmation({
      to: data.email,
      name: data.name,
      subject,
    });

    return {
      success: true,
      messageId,
      message: 'Thank you for reaching out! Our team will get back to you within 24 hours.',
    };
  } catch (_err) {
    return {
      success: false,
      error: 'An unexpected server error occurred while sending your message.',
    };
  }
};
