import React from 'react';
import { ResourceTable, FieldConfig } from '../components/ResourceTable';

interface Product {
  id: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  price: number;
  rating: number;
  reviewsCount: number;
  image: string;
  ingredients: string[];
  benefits: string[];
  howToUse: string;
}

const fields: FieldConfig[] = [
  { name: 'name', label: 'Name', type: 'text', required: true },
  {
    name: 'category',
    label: 'Category',
    type: 'select',
    required: true,
    options: ['Serums', 'Shampoos', 'Supplements', 'Oils', 'Kits'],
  },
  { name: 'shortDescription', label: 'Short Description', type: 'textarea', required: true },
  { name: 'description', label: 'Full Description', type: 'textarea', required: true },
  { name: 'price', label: 'Price (USD)', type: 'number', required: true },
  { name: 'rating', label: 'Rating (0-5)', type: 'number' },
  { name: 'reviewsCount', label: 'Reviews Count', type: 'number' },
  { name: 'image', label: 'Image URL', type: 'text', required: true },
  { name: 'ingredients', label: 'Ingredients', type: 'array', placeholder: 'Biotin, Zinc, ...' },
  { name: 'benefits', label: 'Benefits', type: 'array', placeholder: 'Reduces hair fall, ...' },
  { name: 'howToUse', label: 'How To Use', type: 'textarea', required: true },
];

export const AdminProductsView: React.FC = () => {
  return (
    <ResourceTable<Product>
      title="Products"
      description="Manage the hair care products shown in the shop."
      resourcePath="/admin/products"
      fields={fields}
      emptyItem={{ category: 'Serums', rating: 4.5, reviewsCount: 0, ingredients: [], benefits: [] }}
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'category', label: 'Category' },
        { key: 'price', label: 'Price', render: (p) => `$${p.price}` },
        { key: 'rating', label: 'Rating' },
      ]}
    />
  );
};
