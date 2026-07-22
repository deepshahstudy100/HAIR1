import React from 'react';
import { ResourceTable, FieldConfig } from '../components/ResourceTable';

interface BlogPost {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  author: string;
  date: string;
  image: string;
  readTime: string;
}

const fields: FieldConfig[] = [
  { name: 'title', label: 'Title', type: 'text', required: true },
  { name: 'category', label: 'Category', type: 'text', required: true },
  { name: 'summary', label: 'Summary', type: 'textarea', required: true },
  { name: 'content', label: 'Content', type: 'textarea', required: true },
  { name: 'author', label: 'Author', type: 'text', required: true },
  { name: 'date', label: 'Date', type: 'text', placeholder: 'July 15, 2026', required: true },
  { name: 'image', label: 'Image URL', type: 'text', required: true },
  { name: 'readTime', label: 'Read Time', type: 'text', placeholder: '5 min read', required: true },
];

export const AdminBlogView: React.FC = () => {
  return (
    <ResourceTable<BlogPost>
      title="Blog Posts"
      description="Manage articles shown on the studio's blog."
      resourcePath="/admin/blog"
      fields={fields}
      emptyItem={{}}
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'category', label: 'Category' },
        { key: 'author', label: 'Author' },
        { key: 'date', label: 'Date' },
      ]}
    />
  );
};
