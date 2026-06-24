import { useState, useEffect } from 'react'
import { View, Text, ScrollView, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { getMemberPlans, createOrder } from '@/api'
import useUserStore from '@/store/user'
import './index.scss'

interface PlanItem {
  id: number
  name: string
  type: number
  price: number
  original_price: number
  duration: number
  description: string
  features: string[]
  tag?: string
}

const Member = () => {
  const [plans, setPlans] = useState<PlanItem[]>([])
  const [selectedId, setSelectedId] = useState<number>(0)
  const [userType, setUserType] = useState<number>(1)
  const [loading, setLoading] = useState(false)
  const userInfo = useUserStore((state) => state.userInfo)
  const isLogin = useUserStore((state) => state.isLogin)

  useEffect(() => {
    fetchPlans()
  }, [userType])

  const fetchPlans = async () => {
    try {
      const res: any = await getMemberPlans(userType)
      const planList = res?.list || mockPlans.filter(p => p.type === userType)
      setPlans(planList)
      if (planList.length > 0) {
        setSelectedId(planList[0].id)
      }
    } catch (error) {
      const planList = mockPlans.filter(p => p.type === userType)
      setPlans(planList)
      if (planList.length > 0) {
        setSelectedId(planList[0].id)
      }
    }
  }

  const mockPlans: PlanItem[] = [
    {
      id: 1,
      name: '求职VIP',
      type: 1,
      price: 29.9,
      original_price: 49.9,
      duration: 30,
      description: 'VIP会员专享权益',
      features: [
        'AI智能岗位推荐',
        '简历优先展示',
        '无限次AI对话',
        '专属客服服务',
        '面试技巧指导'
      ],
      tag: '热销'
    },
    {
      id: 2,
      name: '求职保就业版',
      type: 1,
      price: 199,
      original_price: 299,
      duration: 90,
      description: '90天保就业，未就业退款',
      features: [
        '包含全部VIP权益',
        '专属求职顾问',
        '简历优化服务',
        '面试模拟训练',
        '90天未就业退款'
      ],
      tag: '推荐'
    },
    {
      id: 3,
      name: '企业基础版',
      type: 2,
      price: 299,
      original_price: 399,
      duration: 30,
      description: '适合小型餐饮店铺',
      features: [
        '每月100次AI对话',
        '发布10个岗位',
        'AI简历筛选',
        '基础数据统计',
        '在线客服支持'
      ]
    },
    {
      id: 4,
      name: '企业专业版',
      type: 2,
      price: 999,
      original_price: 1299,
      duration: 30,
      description: '适合中型餐饮企业',
      features: [
        '无限次AI对话',
        '发布50个岗位',
        'AI智能人才匹配',
        '高级数据分析',
        '专属客户经理',
        '优先展示岗位'
      ],
      tag: '热销'
    },
    {
      id: 5,
      name: '企业旗舰版',
      type: 2,
      price: 2999,
      original_price: 3999,
      duration: 30,
      description: '适合大型连锁餐饮',
      features: [
        '包含全部专业版权益',
        '无限岗位发布',
        '定制化AI模型',
        'API接口对接',
        '7x24小时服务',
        '专属技术支持'
      ],
      tag: '旗舰'
    }
  ]

  const handleTypeChange = (type: number) => {
    setUserType(type)
  }

  const handleSelectPlan = (id: number) => {
    setSelectedId(id)
  }

  const handleSubscribe = async () => {
    if (!isLogin) {
      Taro.navigateTo({ url: '/pages/login/index' })
      return
    }
    if (!selectedId) {
      Taro.showToast({ title: '请选择套餐', icon: 'none' })
      return
    }
    setLoading(true)
    try {
      const res: any = await createOrder(selectedId)
      if (res?.payParams) {
        Taro.requestPayment({
          ...res.payParams,
          success: () => {
            Taro.showToast({ title: '支付成功', icon: 'success' })
            setTimeout(() => {
              Taro.navigateBack()
            }, 1500)
          },
          fail: () => {
            Taro.showToast({ title: '支付取消', icon: 'none' })
          }
        })
      } else {
        Taro.showToast({ title: '开通成功', icon: 'success' })
        setTimeout(() => {
          Taro.navigateBack()
        }, 1500)
      }
    } catch (error) {
      Taro.showToast({ title: '操作失败，请重试', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const selectedPlan = plans.find(p => p.id === selectedId)

  return (
    <View className='member-page'>
      <ScrollView className='member-content' scrollY enhanced showScrollbar={false}>
        <View className='member-header'>
          <View className='header-bg'></View>
          <View className='header-content'>
            <View className='vip-badge'>
              <Text className='vip-icon'>👑</Text>
              <Text className='vip-title'>餐才网会员</Text>
            </View>
            <Text className='vip-slogan'>AI赋能，让找工作/招人更高效</Text>
          </View>
        </View>

        <View className='type-tabs'>
          <View
            className={`tab-item ${userType === 1 ? 'active' : ''}`}
            onClick={() => handleTypeChange(1)}
          >
            <Text className='tab-text'>求职会员</Text>
          </View>
          <View
            className={`tab-item ${userType === 2 ? 'active' : ''}`}
            onClick={() => handleTypeChange(2)}
          >
            <Text className='tab-text'>企业会员</Text>
          </View>
        </View>

        <View className='plans-section'>
          <Text className='section-title'>选择适合你的套餐</Text>
          <View className='plans-list'>
            {plans.map((plan) => (
              <View
                key={plan.id}
                className={`plan-card ${selectedId === plan.id ? 'selected' : ''}`}
                onClick={() => handleSelectPlan(plan.id)}
              >
                {plan.tag && (
                  <View className={`plan-tag ${plan.tag === '推荐' ? 'hot' : plan.tag === '旗舰' ? 'flagship' : ''}`}>
                    <Text className='tag-text'>{plan.tag}</Text>
                  </View>
                )}
                <View className='plan-name'>{plan.name}</View>
                <View className='plan-price'>
                  <Text className='price-symbol'>¥</Text>
                  <Text className='price-value'>{plan.price}</Text>
                  <Text className='price-original'>¥{plan.original_price}</Text>
                </View>
                <View className='plan-duration'>{plan.duration}天</View>
                <View className='plan-desc'>{plan.description}</View>
                <View className='plan-features'>
                  {plan.features.slice(0, 3).map((feature, index) => (
                    <View key={index} className='feature-item'>
                      <Text className='feature-icon'>✓</Text>
                      <Text className='feature-text'>{feature}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        </View>

        {selectedPlan && (
          <View className='detail-section'>
            <Text className='section-title'>{selectedPlan.name}权益详情</Text>
            <View className='detail-card'>
              {selectedPlan.features.map((feature, index) => (
                <View key={index} className='detail-item'>
                  <Text className='detail-icon'>✅</Text>
                  <Text className='detail-text'>{feature}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View className='agreement-section'>
          <Text className='agreement-text'>
            开通即表示同意
            <Text className='agreement-link'>《会员服务协议》</Text>
          </Text>
        </View>

        <View className='bottom-spacing'></View>
      </ScrollView>

      <View className='bottom-bar'>
        <View className='price-info'>
          <Text className='total-label'>应付金额</Text>
          <View className='total-price'>
            <Text className='price-symbol'>¥</Text>
            <Text className='price-value'>{selectedPlan?.price || 0}</Text>
          </View>
        </View>
        <View className='pay-btn' onClick={handleSubscribe}>
          <Text className='pay-text'>立即开通</Text>
        </View>
      </View>
    </View>
  )
}

export default Member
