'use client';

import * as React from 'react';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import { DataTable, Button, Badge, Modal, Input, FormField } from '@repo/ui';
import { AdminLayoutWrapper } from '../components/AdminLayoutWrapper';

interface ProductItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  inStock: boolean;
  rating: number;
}

const initialProducts: ProductItem[] = [
  {
    id: 'p1',
    name: 'Next.js E-Commerce SaaS Template',
    slug: 'nextjs-saas-template',
    category: 'Templates',
    price: 49,
    inStock: true,
    rating: 4.9,
  },
  {
    id: 'p2',
    name: 'Tailwind CSS Component Kit',
    slug: 'tailwind-component-kit',
    category: 'UI Kits',
    price: 39,
    inStock: true,
    rating: 4.8,
  },
  {
    id: 'p3',
    name: 'Framer Motion Animation Suite',
    slug: 'framer-motion-suite',
    category: 'Animations',
    price: 29,
    inStock: true,
    rating: 4.7,
  },
  {
    id: 'p4',
    name: 'Full-Stack Portfolio Engine',
    slug: 'portfolio-engine',
    category: 'Templates',
    price: 34,
    inStock: true,
    rating: 5.0,
  },
];

const ProductsCMSPage = () => {
  const [productsList, setProductsList] = React.useState<ProductItem[]>(initialProducts);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState<ProductItem | null>(null);

  // Form State
  const [name, setName] = React.useState('');
  const [slug, setSlug] = React.useState('');
  const [category, setCategory] = React.useState('Templates');
  const [price, setPrice] = React.useState('49');

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setName('');
    setSlug('');
    setCategory('Templates');
    setPrice('49');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prod: ProductItem) => {
    setEditingProduct(prod);
    setName(prod.name);
    setSlug(prod.slug);
    setCategory(prod.category);
    setPrice(String(prod.price));
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this product from the catalog?')) {
      setProductsList((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug) return;

    if (editingProduct) {
      setProductsList((prev) =>
        prev.map((p) =>
          p.id === editingProduct.id
            ? { ...p, name, slug, category, price: parseFloat(price) || 0 }
            : p
        )
      );
    } else {
      const newProd: ProductItem = {
        id: `p-${Date.now()}`,
        name,
        slug: slug.toLowerCase().replace(/\s+/g, '-'),
        category,
        price: parseFloat(price) || 0,
        inStock: true,
        rating: 5.0,
      };
      setProductsList((prev) => [newProd, ...prev]);
    }
    setIsModalOpen(false);
  };

  return (
    <AdminLayoutWrapper>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Product Catalog CMS
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Create, update, and manage products visible in Nexus.Shop storefront.
            </p>
          </div>

          <Button
            onClick={handleOpenAdd}
            variant="primary"
            size="sm"
            leadingIcon={<Plus className="h-4 w-4" />}
          >
            Add New Product
          </Button>
        </div>

        {/* Products Table */}
        <DataTable
          title="Catalog Inventory"
          description={`Showing ${productsList.length} products`}
          data={productsList}
          columns={[
            { key: 'name', header: 'Product Name' },
            { key: 'category', header: 'Category' },
            {
              key: 'price',
              header: 'Price',
              render: (row) => <span className="font-semibold">${row.price.toFixed(2)}</span>,
            },
            {
              key: 'inStock',
              header: 'Stock Status',
              render: (row) => (
                <Badge variant={row.inStock ? 'default' : 'destructive'}>
                  {row.inStock ? 'In Stock' : 'Out of Stock'}
                </Badge>
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (row) => (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(row)}
                    className="p-1 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                    title="Edit"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(row.id)}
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

      {/* Product Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
      >
        <form onSubmit={handleSaveProduct} className="space-y-4 pt-2">
          <Input
            label="Product Title"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editingProduct)
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
            }}
            placeholder="e.g. Next.js Starter Bundle"
            required
          />

          <Input
            label="URL Slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="nextjs-starter-bundle"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Category" required>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
              >
                <option value="Templates">Templates</option>
                <option value="UI Kits">UI Kits</option>
                <option value="Animations">Animations</option>
              </select>
            </FormField>

            <Input
              label="Price ($ USD)"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="49"
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border/60">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Product
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayoutWrapper>
  );
};

export default ProductsCMSPage;
