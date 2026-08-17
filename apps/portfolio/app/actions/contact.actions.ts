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

export type PortfolioContactActionState =
  | {
      success: true;
      messageId: string;
      message: string;
    }
  | {
      success: false;
      error: string;
    };

export const submitPortfolioContactAction = async (
  formData: Partial<ContactFormData>
): Promise<PortfolioContactActionState> => {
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
      const firstError =
        Object.values(validation.errors)[0] || 'Please fill in all required fields.';
      return {
        success: false,
        error: firstError,
      };
    }

    const data = validation.sanitizedData || (formData as ContactFormData);
    const messageId = `PF-${Math.floor(100000 + Math.random() * 900000)}`;
    const subject = data.subject || 'Portfolio Inquiry';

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
        console.error('Failed to save portfolio message to database:', dbErr);
      }
    }

    // Send emails (mock)
    const adminEmail = process.env.CONTACT_NOTIFICATION_EMAIL || 'alex@dev.com';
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
      message: 'Thank you for your message! Alex will get back to you shortly.',
    };
  } catch (_err) {
    return {
      success: false,
      error: 'An unexpected error occurred while sending your message.',
    };
  }
};
