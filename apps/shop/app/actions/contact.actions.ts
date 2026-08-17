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
import { ActionState } from './action-types';

// Rate limit: 5 contact messages per minute per IP
const contactLimiter = createRateLimiter({ maxRequests: 5, windowMs: 60_000 });

/**
 * Server Action: Process contact form submission on the server
 */
export const submitContactMessageAction = async (
  formData: Partial<ContactFormData>
): Promise<ActionState<{ messageId: string }>> => {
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
      return {
        success: false,
        error: 'Please fix the errors in your contact form.',
        fieldErrors: validation.errors as Record<string, string>,
      };
    }

    const data = validation.sanitizedData || (formData as ContactFormData);
    const messageId = `MSG-${Math.floor(100000 + Math.random() * 900000)}`;
    const subject = data.subject || 'General Inquiry';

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
        console.error('Failed to save contact message to database:', dbErr);
      }
    }

    // Send emails (mock)
    const adminEmail = process.env.CONTACT_NOTIFICATION_EMAIL || 'admin@nexus-shop.dev';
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
      data: { messageId },
      message: 'Thank you for reaching out! Our team will get back to you shortly.',
    };
  } catch (_err) {
    return {
      success: false,
      error: 'An error occurred while submitting your message.',
    };
  }
};
