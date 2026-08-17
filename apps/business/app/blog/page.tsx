import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heading, Text, Badge, Card, FadeIn } from '@repo/ui';
import { getBlogPosts } from '../data/posts';

const BlogIndexPage = async () => {
  const posts = await getBlogPosts();

  return (
    <div className="w-full py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      <FadeIn direction="down" duration={0.5}>
        <div className="max-w-3xl space-y-4">
          <Badge variant="secondary" className="uppercase tracking-widest text-[11px]">
            Engineering Insights
          </Badge>
          <Heading level={1} size="xl" className="text-foreground">
            Latest Articles & Architecture Case Studies
          </Heading>
          <Text as="p" className="text-muted-foreground text-lg">
            Read technical guides, monorepo performance benchmarks, and security best practices from
            our team.
          </Text>
        </div>
      </FadeIn>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 pt-4">
        {posts.map((post) => (
          <FadeIn key={post.slug} direction="up" duration={0.5}>
            <Link href={`/blog/${post.slug}`} className="group block h-full">
              <Card className="flex flex-col h-full overflow-hidden border border-border bg-card shadow-sm transition-all duration-300 group-hover:shadow-md group-hover:-translate-y-1">
                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-6 flex flex-col flex-1 space-y-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <Badge variant="secondary">{post.category}</Badge>
                    <span>{post.readTime}</span>
                  </div>

                  <Heading
                    level={3}
                    size="sm"
                    className="text-foreground transition-colors group-hover:text-primary leading-snug"
                  >
                    {post.title}
                  </Heading>

                  <Text
                    as="p"
                    className="text-sm text-muted-foreground line-clamp-3 leading-relaxed"
                  >
                    {post.excerpt}
                  </Text>

                  <div className="pt-4 mt-auto border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{post.author}</span>
                    <span>{post.date}</span>
                  </div>
                </div>
              </Card>
            </Link>
          </FadeIn>
        ))}
      </div>
    </div>
  );
};

export default BlogIndexPage;
