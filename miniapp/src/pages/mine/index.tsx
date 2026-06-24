import { View, Text, ScrollView, Image } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import useUserStore from '@/store/user'
import './index.scss'

const Mine = () => {
  const { userInfo, isLogin, logout } = useUserStore()

  useDidShow(() => {
  })

  const handleLogin = () => {
    Taro.navigateTo({ url: '/pages/login/index' })
  }

  const handleLogout = () => {
    Taro.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          logout()
          Taro.showToast({ title: '已退出登录', icon: 'success' })
        }
      }
    })
  }

  const goToMember = () => {
    if (!isLogin) {
      Taro.navigateTo({ url: '/pages/login/index' })
      return
    }
    Taro.navigateTo({ url: '/pages/member/index' })
  }

  const menuItems = [
    { icon: '📋', label: '我的简历', key: 'resume' },
    { icon: '💼', label: '投递记录', key: 'applications' },
    { icon: '⭐', label: '收藏岗位', key: 'favorites' },
    { icon: '📞', label: '联系客服', key: 'contact' },
    { icon: '⚙️', label: '设置', key: 'settings' },
    { icon: '📖', label: '关于我们', key: 'about' },
  ]

  const handleMenuClick = (key: string) => {
    if (!isLogin && key !== 'about' && key !== 'contact') {
      Taro.navigateTo({ url: '/pages/login/index' })
      return
    }
    Taro.showToast({ title: '功能开发中', icon: 'none' })
  }

  const memberLevel = userInfo?.member_level || 0
  const memberLabels = ['普通用户', 'VIP会员', '高级VIP', '企业版']
  const memberColors = ['#999', '#FFD700', '#9B59B6', '#FF6B35']

  return (
    <View className='mine-page'>
      <ScrollView className='mine-content' scrollY enhanced showScrollbar={false}>
        <View className='user-header'>
          {isLogin ? (
            <View className='user-info'>
              <View className='user-avatar'>
                {userInfo?.avatar ? (
                  <Image src={userInfo.avatar} className='avatar-img' mode='aspectFill' />
                ) : (
                  <Text className='avatar-placeholder'>👤</Text>
                )}
              </View>
              <View className='user-detail'>
                <Text className='user-name'>{userInfo?.nickname || '用户'}</Text>
                <View className='user-tags'>
                  <Text
                    className='member-tag'
                    style={{ backgroundColor: memberColors[memberLevel] }}
                  >
                    {memberLabels[memberLevel]}
                  </Text>
                  <Text className='phone-tag'>{userInfo?.phone}</Text>
                </View>
              </View>
              <View className='edit-btn' onClick={handleMenuClick}>
                <Text className='edit-text'>编辑</Text>
              </View>
            </View>
          ) : (
            <View className='login-prompt' onClick={handleLogin}>
              <View className='user-avatar'>
                <Text className='avatar-placeholder'>👤</Text>
              </View>
              <View className='user-detail'>
                <Text className='login-text'>点击登录</Text>
                <Text className='login-subtitle'>登录后享受更多服务</Text>
              </View>
            </View>
          )}
        </View>

        <View className='member-card' onClick={goToMember}>
          <View className='member-left'>
            <Text className='member-icon'>👑</Text>
            <View className='member-info'>
              <Text className='member-title'>{isLogin ? memberLabels[memberLevel] : '开通会员'}</Text>
              <Text className='member-desc'>
                {isLogin
                  ? 'AI智能推荐，优先匹配好工作'
                  : '解锁更多AI功能，找工作更高效'}
              </Text>
            </View>
          </View>
          <View className='member-arrow'>
            <Text className='arrow-text'>{isLogin ? '查看详情' : '立即开通'} ›</Text>
          </View>
        </View>

        <View className='stats-card'>
          <View className='stat-item'>
            <Text className='stat-value'>{userInfo?.ai_chat_count || 0}</Text>
            <Text className='stat-label'>AI对话</Text>
          </View>
          <View className='stat-divider'></View>
          <View className='stat-item'>
            <Text className='stat-value'>{userInfo?.apply_count || 0}</Text>
            <Text className='stat-label'>投递</Text>
          </View>
          <View className='stat-divider'></View>
          <View className='stat-item'>
            <Text className='stat-value'>{userInfo?.favorite_count || 0}</Text>
            <Text className='stat-label'>收藏</Text>
          </View>
          <View className='stat-divider'></View>
          <View className='stat-item'>
            <Text className='stat-value'>{userInfo?.view_count || 0}</Text>
            <Text className='stat-label'>浏览</Text>
          </View>
        </View>

        <View className='menu-card'>
          {menuItems.map((item, index) => (
            <View
              key={item.key}
              className={`menu-item ${index === menuItems.length - 1 ? 'last' : ''}`}
              onClick={() => handleMenuClick(item.key)}
            >
              <View className='menu-left'>
                <Text className='menu-icon'>{item.icon}</Text>
                <Text className='menu-label'>{item.label}</Text>
              </View>
              <Text className='menu-arrow'>›</Text>
            </View>
          ))}
        </View>

        {isLogin && (
          <View className='logout-btn' onClick={handleLogout}>
            <Text className='logout-text'>退出登录</Text>
          </View>
        )}

        <View className='bottom-info'>
          <Text className='bottom-text'>餐才网 v1.0.0</Text>
          <Text className='bottom-text'>AI驱动的餐饮招聘平台</Text>
        </View>
      </ScrollView>
    </View>
  )
}

export default Mine
