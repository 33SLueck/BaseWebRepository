'use client';

import * as React from 'react';
import { ContactSection, FadeIn } from '@repo/ui';
import { submitContactAction } from '../actions/contact.actions';

const ContactPage = () => {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | undefined>(undefined);
  const [successMessage, setSuccessMessage] = React.useState<string | undefined>(undefined);

  const handleSubmit = async (data: { name: string; email: string; message: string }) => {
    setIsSubmitting(true);
    setError(undefined);
    setSuccessMessage(undefined);

    const result = await submitContactAction(data);
    setIsSubmitting(false);

    if (result.success) {
      setSuccessMessage(result.message);
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="w-full py-8">
      <FadeIn direction="up" duration={0.5}>
        <ContactSection
          title="Get in touch with Nexus Business"
          subtitle="Enterprise Support"
          email="enterprise@nexus-business.com"
          phone="+1 (800) 555-0199"
          address="100 Technology Plaza, Suite 800, San Francisco, CA 94105"
          isSubmitting={isSubmitting}
          error={error}
          successMessage={successMessage}
          onSubmit={handleSubmit}
        />
      </FadeIn>
    </div>
  );
};

export default ContactPage;
