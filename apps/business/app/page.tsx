'use client';

import * as React from 'react';
import {
  Hero,
  BenefitsSection,
  StatsSection,
  TimelineSection,
  CtaSection,
  FadeIn,
  ScrollReveal,
  PageTransition,
} from '@repo/ui';

const BusinessHome = () => {
  const benefits = [
    {
      title: 'Strategic Architecture',
      description:
        'We design robust component systems and monorepos tailored for scaling your business operations.',
    },
    {
      title: 'Performance Audited',
      description:
        'Zero waste component layouts designed for high SEO scores and speedy Core Web Vitals.',
    },
    {
      title: 'Consultative Approach',
      description:
        'Hands-on engineering expertise partnering with your internal teams for clean transition delivery.',
    },
  ];

  const stats = [
    { value: '99.8%', label: 'Uptime SLA' },
    { value: '150+', label: 'Digital Products Shipped' },
    { value: '$45M+', label: 'Client Revenue Generated' },
  ];

  const timelineSteps = [
    {
      title: '1. Discovery & Audit',
      description: 'Analyze current stacks, processes, and code bottlenecks.',
    },
    {
      title: '2. Design & Prototype',
      description: 'Draft high-fidelity design tokens and component flows.',
    },
    {
      title: '3. Build & Migrate',
      description: 'Perform modular code conversion in a type-safe environment.',
    },
    {
      title: '4. Deploy & Scale',
      description: 'Launch to Vercel/AWS with continuous CI/CD pipelines.',
    },
  ];

  return (
    <PageTransition className="w-full">
      <FadeIn direction="down" duration={0.6}>
        <Hero
          title="Bespoke Digital Architectures For Scale"
          subtitle="We build high-performance component systems, customized client platforms, and robust monorepos to empower teams worldwide."
          primaryAction={{ label: 'Schedule Consultation', href: '/contact' }}
          secondaryAction={{ label: 'Explore Services', href: '/services' }}
        />
      </FadeIn>

      <ScrollReveal direction="up" once={false} offset="-30px" scale>
        <BenefitsSection title="Why Modern Businesses Choose Nexus" items={benefits} />
      </ScrollReveal>

      <ScrollReveal direction="up" once={false} offset="-30px">
        <StatsSection items={stats} title="Nexus by the Numbers" />
      </ScrollReveal>

      <ScrollReveal direction="up" once={false} offset="-30px">
        <TimelineSection steps={timelineSteps} title="Our Proven Roadmap to Success" />
      </ScrollReveal>

      <ScrollReveal direction="up" once={false} offset="-30px">
        <CtaSection
          eyebrow="Ready to upgrade?"
          title="Let's build your next digital product together"
          description="Get in touch with our solutions engineering team today for a free design audit of your current web application."
          primaryAction={{ label: 'Talk to an Expert', href: '/contact' }}
          secondaryAction={{ label: 'See our Pricing', href: '/services#pricing' }}
        />
      </ScrollReveal>
    </PageTransition>
  );
};

export default BusinessHome;
