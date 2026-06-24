import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import MainLayout from '@/layouts/MainLayout';
import Login from '@/pages/Login';

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const UserList = lazy(() => import('@/pages/UserList'));
const JobList = lazy(() => import('@/pages/JobList'));
const CompanyList = lazy(() => import('@/pages/CompanyList'));
const ResumeList = lazy(() => import('@/pages/ResumeList'));
const MemberManage = lazy(() => import('@/pages/MemberManage'));
const SystemSettings = lazy(() => import('@/pages/SystemSettings'));

const LayoutWithChildren = () => (
  <MainLayout>
    <Outlet />
  </MainLayout>
);

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<LayoutWithChildren />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <Suspense fallback={<div style={{ padding: 24 }}>加载中...</div>}>
              <Dashboard />
            </Suspense>
          }
        />
        <Route
          path="users"
          element={
            <Suspense fallback={<div style={{ padding: 24 }}>加载中...</div>}>
              <UserList />
            </Suspense>
          }
        />
        <Route
          path="jobs"
          element={
            <Suspense fallback={<div style={{ padding: 24 }}>加载中...</div>}>
              <JobList />
            </Suspense>
          }
        />
        <Route
          path="companies"
          element={
            <Suspense fallback={<div style={{ padding: 24 }}>加载中...</div>}>
              <CompanyList />
            </Suspense>
          }
        />
        <Route
          path="resumes"
          element={
            <Suspense fallback={<div style={{ padding: 24 }}>加载中...</div>}>
              <ResumeList />
            </Suspense>
          }
        />
        <Route
          path="members"
          element={
            <Suspense fallback={<div style={{ padding: 24 }}>加载中...</div>}>
              <MemberManage />
            </Suspense>
          }
        />
        <Route
          path="settings"
          element={
            <Suspense fallback={<div style={{ padding: 24 }}>加载中...</div>}>
              <SystemSettings />
            </Suspense>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;
