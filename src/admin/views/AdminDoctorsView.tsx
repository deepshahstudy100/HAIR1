import React from 'react';
import { ResourceTable, FieldConfig } from '../components/ResourceTable';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  experience: number;
  degree: string;
  description: string;
  photo: string;
  rating: number;
  availableTimings: string[];
  email: string;
  phone: string;
  clinicAddress: string;
}

const fields: FieldConfig[] = [
  { name: 'name', label: 'Name', type: 'text', required: true },
  { name: 'specialty', label: 'Specialty', type: 'text', required: true },
  { name: 'experience', label: 'Experience (years)', type: 'number', required: true },
  { name: 'degree', label: 'Degree', type: 'text', required: true },
  { name: 'description', label: 'Description', type: 'textarea', required: true },
  { name: 'photo', label: 'Photo URL', type: 'text', required: true },
  { name: 'rating', label: 'Rating (0-5)', type: 'number' },
  { name: 'availableTimings', label: 'Available Timings', type: 'array', placeholder: '10:00 AM, 11:30 AM' },
  { name: 'email', label: 'Email', type: 'text', required: true },
  { name: 'phone', label: 'Phone', type: 'text', required: true },
  { name: 'clinicAddress', label: 'Clinic Address', type: 'text', required: true },
];

export const AdminDoctorsView: React.FC = () => {
  return (
    <ResourceTable<Doctor>
      title="Doctors"
      description="Manage the specialists shown across the site and available for consultation booking."
      resourcePath="/admin/doctors"
      fields={fields}
      emptyItem={{ rating: 4.8, availableTimings: [] }}
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'specialty', label: 'Specialty' },
        { key: 'experience', label: 'Exp.', render: (d) => `${d.experience} yrs` },
        { key: 'rating', label: 'Rating' },
      ]}
    />
  );
};
