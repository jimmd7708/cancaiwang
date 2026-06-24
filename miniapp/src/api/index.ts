import request from '@/utils/request'

export const sendSmsCode = (phone: string, type: string = 'login') => {
  return request({
    url: '/auth/send-code',
    method: 'POST',
    data: { phone, type }
  })
}

export const loginByPhone = (phone: string, code: string) => {
  return request({
    url: '/auth/login-by-phone',
    method: 'POST',
    data: { phone, code }
  })
}

export const getUserInfo = () => {
  return request({
    url: '/user/info',
    method: 'GET'
  })
}

export const updateUserInfo = (data: any) => {
  return request({
    url: '/user/info',
    method: 'PUT',
    data
  })
}

export const getJobList = (params: any) => {
  return request({
    url: '/job/list',
    method: 'GET',
    data: params
  })
}

export const getJobDetail = (id: number) => {
  return request({
    url: `/job/${id}`,
    method: 'GET'
  })
}

export const getDialogueHistory = () => {
  return request({
    url: '/dialogue/history',
    method: 'GET'
  })
}

export const sendDialogueMessage = (content: string, type: string = 'text') => {
  return request({
    url: '/dialogue/send',
    method: 'POST',
    data: { content, type }
  })
}

export const voiceToText = (filePath: string) => {
  return request({
    url: '/voice/asr',
    method: 'POST',
    data: { filePath }
  })
}

export const textToVoice = (text: string) => {
  return request({
    url: '/voice/tts',
    method: 'POST',
    data: { text }
  })
}

export const getMemberPlans = (type: number = 1) => {
  return request({
    url: '/member/plans',
    method: 'GET',
    data: { type }
  })
}

export const createOrder = (planId: number, payType: string = 'wechat') => {
  return request({
    url: '/order/create',
    method: 'POST',
    data: { planId, payType }
  })
}

export const getMyOrders = (params: any) => {
  return request({
    url: '/order/my',
    method: 'GET',
    data: params
  })
}

export const getResumeDetail = () => {
  return request({
    url: '/resume/detail',
    method: 'GET'
  })
}

export const saveResume = (data: any) => {
  return request({
    url: '/resume',
    method: 'POST',
    data
  })
}
