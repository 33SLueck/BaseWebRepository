'use server';

import { prisma, isDbConfigured, MessageStatus } from '@repo/db';

export interface InquiryMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

const initialMessages: InquiryMessage[] = [
  {
    id: 'MSG-9021',
    name: 'Laura Vance',
    email: 'laura@agency.com',
    subject: 'Monorepo Enterprise Licensing',
    message:
      'Hi team! We are looking to license your Next.js monorepo templates for 15 developers. Do you offer custom enterprise invoicing?',
    status: 'Unread',
    createdAt: '2026-07-19 11:45',
  },
  {
    id: 'MSG-7821',
    name: 'Markus Weber',
    email: 'markus@startup.de',
    subject: 'Storybook Integration Support',
    message:
      'Hello, I have a question regarding Framer Motion wrappers inside Storybook. Is there an example for scroll triggers?',
    status: 'Unread',
    createdAt: '2026-07-19 10:12',
  },
  {
    id: 'MSG-3491',
    name: 'David Chen',
    email: 'david@chen.dev',
    subject: 'Tailwind v4 PostCSS Config',
    message: 'Great job on the repository setup! Everything built cleanly with zero errors.',
    status: 'Read',
    createdAt: '2026-07-18 16:30',
  },
];

export const getMessagesAction = async (): Promise<InquiryMessage[]> => {
  try {
    if (isDbConfigured()) {
      const messages = await prisma.contactMessage.findMany({
        orderBy: { createdAt: 'desc' },
      });

      return messages.map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        subject: m.subject,
        message: m.message,
        status: m.status,
        createdAt: m.createdAt.toISOString().replace('T', ' ').slice(0, 16),
      }));
    }
  } catch (err) {
    console.error('Error fetching contact messages from database:', err);
  }

  return initialMessages;
};

export const updateMessageStatusAction = async (
  messageId: string,
  newStatus: MessageStatus
): Promise<{ success: boolean; error?: string }> => {
  try {
    if (isDbConfigured()) {
      await prisma.contactMessage.update({
        where: { id: messageId },
        data: { status: newStatus },
      });
    }
    return { success: true };
  } catch (err) {
    console.error('Error updating message status:', err);
    return { success: false, error: 'Failed to update message status.' };
  }
};

export const deleteMessageAction = async (
  messageId: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    if (isDbConfigured()) {
      await prisma.contactMessage.delete({
        where: { id: messageId },
      });
    }
    return { success: true };
  } catch (err) {
    console.error('Error deleting message:', err);
    return { success: false, error: 'Failed to delete message.' };
  }
};
