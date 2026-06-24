import { useState, useEffect } from 'react'
import { View, Text, Input, Button, Image, Toast } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { sendSmsCode, loginByPhone } from '@/api'
import useUserStore from '@/store/user'
import './index.scss'

const Login = () => {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [loading, setLoading] = useState(false)
  const setToken = useUserStore((state) => state.setToken)
  const setUserInfo = useUserStore((state) => state.setUserInfo)

  useDidShow(() => {
    const token = Taro.getStorageSync('token')
    if (token) {
      Taro.switchTab({ url: '/pages/index/index' })
    }
  })

  useEffect(() => {
    let timer: any = null
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((c) => c - 1)
      }, 1000)
    }
    return () => {
      if (timer) clearInterval(timer)
    }
  }, [countdown])

  const handleSendCode = async () => {
    if (!phone) {
      Taro.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      Taro.showToast({ title: '手机号格式不正确', icon: 'none' })
      return
    }
    try {
      await sendSmsCode(phone)
      Taro.showToast({ title: '验证码已发送', icon: 'success' })
      setCountdown(60)
    } catch (error) {
      Taro.showToast({ title: '发送失败，请重试', icon: 'none' })
    }
  }

  const handleLogin = async () => {
    if (!phone) {
      Taro.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }
    if (!code) {
      Taro.showToast({ title: '请输入验证码', icon: 'none' })
      return
    }
    setLoading(true)
    try {
      const res: any = await loginByPhone(phone, code)
      setToken(res.token)
      setUserInfo(res.userInfo)
      Taro.showToast({ title: '登录成功', icon: 'success' })
      setTimeout(() => {
        Taro.switchTab({ url: '/pages/index/index' })
      }, 1000)
    } catch (error) {
      Taro.showToast({ title: '登录失败，请重试', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const handleWechatLogin = async () => {
    try {
      const res = await Taro.login()
      if (res.code) {
        Taro.showToast({ title: '微信登录开发中', icon: 'none' })
      }
    } catch (error) {
      Taro.showToast({ title: '微信登录失败', icon: 'none' })
    }
  }

  return (
    <View className='login-container'>
      <View className='login-header'>
        <View className='logo-box'>
          <Text className='logo-text'>餐才网</Text>
          <Text className='logo-subtitle'>AI餐饮招聘助手</Text>
        </View>
      </View>

      <View className='login-content'>
        <View className='form-item'>
          <Text className='form-label'>手机号</Text>
          <Input
            className='form-input'
            type='number'
            placeholder='请输入手机号'
            value={phone}
            maxlength={11}
            onInput={(e: any) => setPhone(e.detail.value)}
          />
        </View>

        <View className='form-item'>
          <Text className='form-label'>验证码</Text>
          <View className='code-input-row'>
            <Input
              className='form-input code-input'
              type='number'
              placeholder='请输入验证码'
              value={code}
              maxlength={6}
              onInput={(e: any) => setCode(e.detail.value)}
            />
            <View
              className={`code-btn ${countdown > 0 ? 'disabled' : ''}`}
              onClick={countdown > 0 ? undefined : handleSendCode}
            >
              {countdown > 0 ? `${countdown}s` : '获取验证码'}
            </View>
          </View>
        </View>

        <Button
          className='login-btn'
          loading={loading}
          onClick={handleLogin}
        >
          登录 / 注册
        </Button>

        <View className='agreement'>
          <Text className='agreement-text'>
            登录即表示同意
            <Text className='agreement-link'>《用户协议》</Text>
            和
            <Text className='agreement-link'>《隐私政策》</Text>
          </Text>
        </View>

        <View className='divider'>
          <View className='divider-line'></View>
          <Text className='divider-text'>其他登录方式</Text>
          <View className='divider-line'></View>
        </View>

        <View className='other-login'>
          <View className='wechat-login' onClick={handleWechatLogin}>
            <Text className='wechat-icon'>💬</Text>
            <Text className='wechat-text'>微信登录</Text>
          </View>
        </View>
      </View>
    </View>
  )
}

export default Login
