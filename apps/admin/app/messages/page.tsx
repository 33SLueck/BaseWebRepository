'use client';

import * as React from 'react';
import { Trash2 } from 'lucide-react';
import { DataTable, Badge, Button, Modal } from '@repo/ui';
import { AdminLayoutWrapper } from '../components/AdminLayoutWrapper';
import {
  getMessagesAction,
  updateMessageStatusAction,
  deleteMessageAction,
  InquiryMessage,
} from '../actions/messages.actions';

const MessagesInboxPage = () => {
  const [messagesList, setMessagesList] = React.useState<InquiryMessage[]>([]);
  const [selectedMessage, setSelectedMessage] = React.useState<InquiryMessage | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);

  const loadMessages = React.useCallback(async () => {
    setIsLoading(true);
    const data = await getMessagesAction();
    setMessagesList(data);
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleOpenMessage = async (msg: InquiryMessage) => {
    setSelectedMessage(msg);
    if (msg.status === 'Unread') {
      setMessagesList((prev) => prev.map((m) => (m.id === msg.id ? { ...m, status: 'Read' } : m)));
      await updateMessageStatusAction(msg.id, 'Read');
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (confirm('Delete this message?')) {
      setMessagesList((prev) => prev.filter((m) => m.id !== id));
      if (selectedMessage?.id === id) setSelectedMessage(null);
      await deleteMessageAction(id);
    }
  };

  return (
    <AdminLayoutWrapper>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Inquiries Inbox</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage customer inquiries submitted via contact Server Actions across apps.
          </p>
        </div>

        {/* Messages Table */}
        <DataTable
          title="Customer Support Messages"
          description={
            isLoading ? 'Loading messages…' : `Showing ${messagesList.length} total messages`
          }
          data={messagesList}
          columns={[
            { key: 'name', header: 'Sender' },
            { key: 'email', header: 'Email' },
            { key: 'subject', header: 'Subject' },
            {
              key: 'status',
              header: 'Status',
              render: (row) => (
                <Badge
                  variant={
                    row.status === 'Unread'
                      ? 'destructive'
                      : row.status === 'Responded'
                        ? 'default'
                        : 'secondary'
                  }
                >
                  {row.status}
                </Badge>
              ),
            },
            { key: 'createdAt', header: 'Received' },
            {
              key: 'actions',
              header: 'Actions',
              render: (row) => (
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => handleOpenMessage(row)}>
                    View Message
                  </Button>
                  <button
                    type="button"
                    onClick={() => handleDeleteMessage(row.id)}
                    className="p-1 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Message Reader Modal */}
      {selectedMessage && (
        <Modal
          isOpen={!!selectedMessage}
          onClose={() => setSelectedMessage(null)}
          title={selectedMessage.subject}
        >
          <div className="space-y-4 pt-2">
            <p className="text-xs text-muted-foreground font-semibold">
              From: {selectedMessage.name} ({selectedMessage.email})
            </p>
            <div className="rounded-lg bg-muted/40 p-4 border border-border text-sm text-foreground space-y-2">
              <p className="font-mono text-xs text-muted-foreground">
                Received: {selectedMessage.createdAt}
              </p>
              <p className="whitespace-pre-wrap leading-relaxed">{selectedMessage.message}</p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setSelectedMessage(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={async () => {
                  alert(`Reply initiated for ${selectedMessage.email}`);
                  await updateMessageStatusAction(selectedMessage.id, 'Responded');
                  setMessagesList((prev) =>
                    prev.map((m) =>
                      m.id === selectedMessage.id ? { ...m, status: 'Responded' } : m
                    )
                  );
                  setSelectedMessage(null);
                }}
              >
                Reply to Email
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </AdminLayoutWrapper>
  );
};

export default MessagesInboxPage;
