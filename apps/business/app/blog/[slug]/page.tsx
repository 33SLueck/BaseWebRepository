import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Heading, Text, Badge, FadeIn } from '@repo/ui';
import { getBlogPosts, getBlogPostBySlug } from '../../data/posts';

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export const generateStaticParams = async () => {
  const posts = await getBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
};

const BlogPostDetailPage = async ({ params }: PostPageProps) => {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="w-full py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
      <FadeIn direction="down" duration={0.5}>
        <div className="space-y-6">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Articles
          </Link>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <Badge variant="secondary">{post.category}</Badge>
            <span>•</span>
            <span>{post.readTime}</span>
            <span>•</span>
            <span>{post.date}</span>
          </div>

          <Heading level={1} size="xl" className="text-foreground leading-tight">
            {post.title}
          </Heading>

          <p className="text-sm font-medium text-muted-foreground">By {post.author}</p>
        </div>
      </FadeIn>

      <FadeIn direction="up" duration={0.5}>
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-muted">
          <Image
            src={post.image}
            alt={post.title}
            fill
            sizes="(max-width: 1024px) 100vw, 800px"
            className="object-cover"
            priority
          />
        </div>
      </FadeIn>

      <FadeIn direction="up" duration={0.5}>
        <article className="prose dark:prose-invert max-w-none text-foreground space-y-4 leading-relaxed">
          {post.content.split('\n\n').map((paragraph, idx) => {
            if (paragraph.startsWith('## ')) {
              return (
                <Heading key={idx} level={2} size="md" className="pt-6 text-foreground">
                  {paragraph.replace('## ', '')}
                </Heading>
              );
            }
            if (paragraph.startsWith('### ')) {
              return (
                <Heading key={idx} level={3} size="sm" className="pt-4 text-foreground">
                  {paragraph.replace('### ', '')}
                </Heading>
              );
            }
            return (
              <Text key={idx} as="p" className="text-muted-foreground text-base leading-relaxed">
                {paragraph}
              </Text>
            );
          })}
        </article>
      </FadeIn>
    </div>
  );
};

export default BlogPostDetailPage;
