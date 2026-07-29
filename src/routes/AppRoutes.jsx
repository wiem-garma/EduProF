import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { StudentList } from '../pages/Students';
import { Dashboard } from '../pages/Dashboard';
import { ResourcePage } from '../pages/ResourcePage';

export const AppRoutes = () => (
  <BrowserRouter>
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/students" element={<StudentList />} />
        <Route path="/classes" element={<ResourcePage resourceKey="classes" />} />
        <Route path="/subjects" element={<ResourcePage resourceKey="subjects" />} />
        <Route path="/grades" element={<ResourcePage resourceKey="grades" />} />
        <Route path="/attendances" element={<ResourcePage resourceKey="attendances" />} />
        <Route path="/assessments" element={<ResourcePage resourceKey="assessments" />} />
        <Route path="/teacher-subjects" element={<ResourcePage resourceKey="teacherSubjects" />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  </BrowserRouter>
);
