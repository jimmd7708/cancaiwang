import request from '@/utils/request';

export const adminLogin = (data: { username: string; password: string }) => {
  return request.post('/admin/login', data);
};

export const getOverviewStats = () => {
  return request.get('/admin/stats/overview');
};

export const getUserList = (params: any) => {
  return request.get('/admin/user/list', { params });
};

export const updateUserStatus = (id: number, status: number) => {
  return request.put(`/admin/user/${id}/status`, { status });
};

export const getJobList = (params: any) => {
  return request.get('/admin/job/list', { params });
};

export const auditJob = (id: number, pass: boolean, reason?: string) => {
  return request.put(`/admin/job/${id}/audit`, { pass, reason });
};

export const offlineJob = (id: number) => {
  return request.put(`/admin/job/${id}/offline`);
};

export const updateJobPlatformStatus = (id: number, platform: string, enabled: boolean) => {
  return request.put(`/admin/job/${id}/platform`, { platform, enabled });
};

export const getCompanyList = (params: any) => {
  return request.get('/admin/company/list', { params });
};

export const auditCompany = (id: number, pass: boolean, reason?: string) => {
  return request.put(`/admin/company/${id}/audit`, { pass, reason });
};
