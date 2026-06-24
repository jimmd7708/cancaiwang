import Taro from '@tarojs/taro'

const BASE_URL = process.env.NODE_ENV === 'development' 
  ? '/api' 
  : 'https://api.cancaiwang.com/api'

interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  header?: any
  showLoading?: boolean
}

const request = <T = any>(options: RequestOptions): Promise<T> => {
  const { url, method = 'GET', data, header = {}, showLoading = false } = options

  return new Promise((resolve, reject) => {
    const token = Taro.getStorageSync('token')

    if (showLoading) {
      Taro.showLoading({ title: '加载中...', mask: true })
    }

    Taro.request({
      url: BASE_URL + url,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...header
      },
      success: (res) => {
        if (showLoading) {
          Taro.hideLoading()
        }
        
        const result: any = res.data
        
        if (res.statusCode === 200) {
          if (result.code === 0 || result.code === 200) {
            resolve(result.data || result)
          } else if (res.statusCode === 401 || result.code === 401) {
            Taro.removeStorageSync('token')
            Taro.removeStorageSync('userInfo')
            Taro.redirectTo({ url: '/pages/login/index' })
            reject(new Error('登录已过期'))
          } else {
            Taro.showToast({
              title: result.message || '请求失败',
              icon: 'none'
            })
            reject(new Error(result.message || '请求失败'))
          }
        } else {
          Taro.showToast({
            title: '网络错误',
            icon: 'none'
          })
          reject(new Error('网络错误'))
        }
      },
      fail: (err) => {
        if (showLoading) {
          Taro.hideLoading()
        }
        Taro.showToast({
          title: err.errMsg || '网络错误',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}

export default request
