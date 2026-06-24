import { create } from 'zustand'
import Taro from '@tarojs/taro'

interface UserInfo {
  id: number
  phone: string
  nickname: string
  avatar: string
  user_type: number
  member_level: number
  ai_model_level: number
}

interface UserStore {
  token: string
  userInfo: UserInfo | null
  isLogin: boolean
  setToken: (token: string) => void
  setUserInfo: (info: UserInfo) => void
  logout: () => void
  checkLogin: () => boolean
}

const useUserStore = create<UserStore>((set, get) => ({
  token: Taro.getStorageSync('token') || '',
  userInfo: Taro.getStorageSync('userInfo') || null,
  isLogin: !!Taro.getStorageSync('token'),

  setToken: (token: string) => {
    Taro.setStorageSync('token', token)
    set({ token, isLogin: !!token })
  },

  setUserInfo: (info: UserInfo) => {
    Taro.setStorageSync('userInfo', info)
    set({ userInfo: info })
  },

  logout: () => {
    Taro.removeStorageSync('token')
    Taro.removeStorageSync('userInfo')
    set({ token: '', userInfo: null, isLogin: false })
  },

  checkLogin: () => {
    const { token } = get()
    if (!token) {
      Taro.navigateTo({ url: '/pages/login/index' })
      return false
    }
    return true
  }
}))

export default useUserStore
