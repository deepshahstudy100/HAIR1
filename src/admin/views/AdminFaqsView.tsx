import React from 'react';
import { ResourceTable, FieldConfig } from '../components/ResourceTable';

interface Faq {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const fields: FieldConfig[] = [
  { name: 'question', label: 'Question', type: 'text', required: true },
  { name: 'answer', label: 'Answer', type: 'textarea', required: true },
  {
    name: 'category',
    label: 'Category',
    type: 'select',
    required: true,
    options: ['General', 'Products', 'Consultation', 'Transplant'],
  },
];

export const AdminFaqsView: React.FC = () => {
  return (
    <ResourceTable<Faq>
      title="FAQs"
      description="Manage frequently asked questions shown on the landing page."
      resourcePath="/admin/faqs"
      fields={fields}
      emptyItem={{ category: 'General' }}
      columns={[
        { key: 'question', label: 'Question' },
        { key: 'category', label: 'Category' },
      ]}
    />
  );
};
