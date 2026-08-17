import React from 'react';

interface PageProps {
  params: Promise<{ slug: string }>;
}

const CategoryPage = async ({ params }: PageProps) => {
  const resolvedParams = await params;
  return <div>Category: {resolvedParams.slug}</div>;
};

export default CategoryPage;
