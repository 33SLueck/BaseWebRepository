'use client';

import * as React from 'react';
import Image from 'next/image';
import {
  Header,
  Hero,
  SplitSection,
  ProjectsSection,
  ContactSection,
  Footer,
  Heading,
  Text,
  Badge,
  FadeIn,
  PageTransition,
  HoverScale,
  navigationConfig,
} from '@repo/ui';
import { submitPortfolioContactAction } from './actions/contact.actions';
import { portfolioProjects, getPortfolioProjects } from './data/projects';

const PortfolioHome = () => {
  const [projectsList, setProjectsList] = React.useState(portfolioProjects);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | undefined>(undefined);
  const [successMessage, setSuccessMessage] = React.useState<string | undefined>(undefined);

  React.useEffect(() => {
    getPortfolioProjects().then(setProjectsList);
  }, []);

  const { navItems, footerColumns } = navigationConfig.portfolio;

  const skills = [
    'Next.js (App Router)',
    'React & TypeScript',
    'Tailwind CSS & PostCSS',
    'Storybook Component Testing',
    'RESTful & GraphQL APIs',
    'Responsive Web Design',
    'SEO Optimization',
    'E-commerce Integration',
  ];

  const handleContactSubmit = async (data: { name: string; email: string; message: string }) => {
    setIsSubmitting(true);
    setError(undefined);
    setSuccessMessage(undefined);

    const result = await submitPortfolioContactAction(data);
    setIsSubmitting(false);

    if (result.success) {
      setSuccessMessage(result.message);
    } else {
      setError(result.error);
    }
  };

  return (
    <PageTransition className="min-h-screen flex flex-col bg-background">
      <Header
        logo={<span className="text-xl font-bold tracking-tight text-foreground">Alex.Dev</span>}
        navItems={navItems}
      />

      <main className="flex-grow">
        <FadeIn direction="down" duration={0.6}>
          <Hero
            title="Building Modern Web Experiences"
            subtitle="I am a Creative Full-Stack Developer specializing in beautiful UI component architectures, lightning-fast Next.js templates, and robust e-commerce platforms."
            primaryAction={{ label: 'View Selected Works', href: '#work' }}
            secondaryAction={{ label: 'Get in Touch', href: '#contact' }}
          />
        </FadeIn>

        {/* Selected Works Section */}
        <section id="work" className="scroll-mt-16">
          <FadeIn direction="up" delay={0.1}>
            <ProjectsSection
              eyebrow="Selected Works"
              title="Projects I've built"
              description="A selection of recent client and personal projects — from e-commerce platforms and SaaS dashboards to open-source tools and creative agency sites."
              projects={projectsList}
              filterable
            />
          </FadeIn>
        </section>

        {/* About Section */}
        <section id="about" className="scroll-mt-16">
          <FadeIn direction="up" delay={0.15}>
            <SplitSection
              eyebrow="A bit about myself"
              title="Passionate about clean code and modern aesthetics"
              description="I help agencies, freelancers, and businesses transform their ideas into functional digital platforms. With a focus on performance, responsive layouts, and reusable components, I deliver robust user experiences."
              visual={
                <HoverScale scale={1.02}>
                  <Image
                    src="https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=80"
                    alt="Workspace desk with screen showing code"
                    width={800}
                    height={600}
                    className="rounded-xl border border-border object-cover aspect-video md:aspect-square w-full"
                    priority={false}
                  />
                </HoverScale>
              }
              content={
                <div className="space-y-6">
                  <div>
                    <Heading level={3} size="md" className="mb-3">
                      My Core Tech Stack
                    </Heading>
                    <Text as="p" className="text-sm text-muted-foreground mb-4">
                      Here are some of the primary technologies and tools I work with daily:
                    </Text>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill, index) => (
                        <Badge key={index} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              }
            />
          </FadeIn>
        </section>

        {/* Contact Section */}
        <section id="contact" className="scroll-mt-16">
          <FadeIn direction="up" delay={0.2}>
            <ContactSection
              title="Let's build something together"
              subtitle="Contact Me"
              isSubmitting={isSubmitting}
              error={error}
              successMessage={successMessage}
              onSubmit={handleContactSubmit}
              email="alex@dev.com"
              phone="+49 (0) 176 12345678"
              address="Schönhauser Allee, Berlin, Germany"
            />
          </FadeIn>
        </section>
      </main>

      <Footer
        logo={<span className="text-xl font-bold tracking-tight text-foreground">Alex.Dev</span>}
        columns={footerColumns}
      />
    </PageTransition>
  );
};

export default PortfolioHome;
