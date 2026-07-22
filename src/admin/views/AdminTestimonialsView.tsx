import React from 'react';
import { ResourceTable, FieldConfig } from '../components/ResourceTable';

interface Testimonial {
  id: string;
  name: string;
  review: string;
  rating: number;
  image: string;
  beforeImage?: string;
  afterImage?: string;
  condition: string;
  treatment: string;
}

const fields: FieldConfig[] = [
  { name: 'name', label: 'Patient Name', type: 'text', required: true },
  { name: 'review', label: 'Review', type: 'textarea', required: true },
  { name: 'rating', label: 'Rating (0-5)', type: 'number', required: true },
  { name: 'image', label: 'Photo URL', type: 'text', required: true },
  { name: 'beforeImage', label: 'Before Photo URL', type: 'text' },
  { name: 'afterImage', label: 'After Photo URL', type: 'text' },
  { name: 'condition', label: 'Condition', type: 'text', required: true },
  { name: 'treatment', label: 'Treatment', type: 'text', required: true },
];

export const AdminTestimonialsView: React.FC = () => {
  return (
    <ResourceTable<Testimonial>
      title="Testimonials"
      description="Manage patient success stories shown on the landing page."
      resourcePath="/admin/testimonials"
      fields={fields}
      emptyItem={{ rating: 5 }}
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'condition', label: 'Condition' },
        { key: 'treatment', label: 'Treatment' },
        { key: 'rating', label: 'Rating' },
      ]}
    />
  );
};
