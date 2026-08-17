'use client';

import * as React from 'react';
import { TeamSection, SplitSection, Heading } from '@repo/ui';

const AboutPage = () => {
  const members = [
    {
      name: 'Sarah Connor',
      role: 'Chief Executive Officer',
      imageUrl:
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
      fallbackInitials: 'SC',
      bio: 'Sarah leads strategic direction with over 15 years of technology architecture experience.',
    },
    {
      name: 'Marcus Wright',
      role: 'Head of Solutions Engineering',
      imageUrl:
        'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop&q=80',
      fallbackInitials: 'MW',
      bio: 'Marcus oversees all client deliveries, specializing in React component design patterns.',
    },
    {
      name: 'Elena Rostova',
      role: 'Lead UI/UX Designer',
      imageUrl:
        'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80',
      fallbackInitials: 'ER',
      bio: 'Elena crafts clean design systems, turning complex business workflows into simple mockups.',
    },
  ];

  return (
    <div className="w-full py-12 space-y-16">
      {/* Intro Split Section */}
      <SplitSection
        eyebrow="Our Mission"
        title="We believe in type-safe engineering & modern aesthetics"
        description="Founded in 2024, Nexus Business Solutions helps organizations break down complex software architectures into clean, maintainable monorepos. We combine premium visual design with rigorous software practices."
        visual={
          <img
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80"
            alt="Team working together on designs"
            className="rounded-xl border border-border object-cover aspect-video w-full"
          />
        }
        content={
          <div className="space-y-4">
            <Heading level={3} size="sm">
              Our Core Principles
            </Heading>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
              <li>Commitment to accessibility (WCAG compliance)</li>
              <li>Type safety first using TypeScript</li>
              <li>Modular component reuse across projects</li>
              <li>Transparent communication & collaboration</li>
            </ul>
          </div>
        }
      />

      {/* Team Members */}
      <TeamSection title="Meet Our Leadership Team" subtitle="Our People" members={members} />
    </div>
  );
};

export default AboutPage;
