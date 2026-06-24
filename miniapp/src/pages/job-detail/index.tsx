import { useState, useEffect } from 'react'
import { View, Text, ScrollView, Button, Image } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { getJobDetail } from '@/api'
import useUserStore from '@/store/user'
import './index.scss'

const JobDetail = () => {
  const router = useRouter()
  const id = router.params.id
  const [job, setJob] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const isLogin = useUserStore((state) => state.isLogin)

  useEffect(() => {
    fetchDetail()
  }, [id])

  const fetchDetail = async () => {
    setLoading(true)
    try {
      const res: any = await getJobDetail(Number(id))
      setJob(res || mockJob)
    } catch (error) {
      setJob(mockJob)
    } finally {
      setLoading(false)
    }
  }

  const mockJob = {
    id: 1,
    title: '川菜厨师',
    salary_min: 6000,
    salary_max: 10000,
    salary_type: '月薪',
    city: '北京',
    district: '朝阳区',
    address: '朝阳区建国路88号',
    category: '厨师',
    job_type: '全职',
    experience_years: '3-5年',
    education: '不限',
    people_count: 3,
    company_name: '川味居餐饮有限公司',
    company_scale: '50-100人',
    company_industry: '中餐',
    description: '岗位职责：\n1. 负责川菜菜品的制作，保证菜品质量和口味；\n2. 负责厨房日常管理，食材采购和库存管理；\n3. 严格遵守食品安全规范，确保厨房卫生。\n\n任职要求：\n1. 3年以上川菜厨师经验，擅长川菜经典菜品；\n2. 熟悉厨房运作流程，有团队管理经验优先；\n3. 身体健康，无传染病史；\n4. 吃苦耐劳，有责任心。',
    requirements: '川菜熟练，有团队合作精神',
    benefits: ['包吃住', '月休4天', '年终奖', '节日福利', '员工聚餐'],
    contact_name: '张经理',
    contact_phone: '138****8001',
    created_at: '2024-01-15',
    view_count: 256,
    apply_count: 28
  }

  const handleApply = () => {
    if (!isLogin) {
      Taro.navigateTo({ url: '/pages/login/index' })
      return
    }
    Taro.showToast({ title: '投递成功！', icon: 'success' })
  }

  const handleChat = () => {
    if (!isLogin) {
      Taro.navigateTo({ url: '/pages/login/index' })
      return
    }
    Taro.switchTab({ url: '/pages/index/index' })
  }

  const handleCall = () => {
    if (job?.contact_phone) {
      Taro.makePhoneCall({
        phoneNumber: job.contact_phone.replace(/\*/g, '0')
      })
    }
  }

  if (loading || !job) {
    return (
      <View className='loading-container'>
        <Text className='loading-text'>加载中...</Text>
      </View>
    )
  }

  return (
    <View className='job-detail'>
      <ScrollView className='detail-content' scrollY enhanced showScrollbar={false}>
        <View className='job-header-card'>
          <Text className='job-title'>{job.title}</Text>
          <Text className='job-salary'>{job.salary_min}-{job.salary_max}·{job.salary_type}</Text>
          <View className='job-tags'>
            <Text className='job-tag'>{job.job_type}</Text>
            <Text className='job-tag'>{job.experience_years}</Text>
            <Text className='job-tag'>{job.education}</Text>
            <Text className='job-tag'>招{job.people_count}人</Text>
          </View>
          <View className='job-location-row'>
            <Text className='location-icon'>📍</Text>
            <Text className='location-text'>{job.city} · {job.district}</Text>
          </View>
        </View>

        <View className='section-card'>
          <Text className='section-title'>福利待遇</Text>
          <View className='benefits-list'>
            {job.benefits.map((benefit: string, index: number) => (
              <View key={index} className='benefit-item'>
                <Text className='benefit-icon'>✓</Text>
                <Text className='benefit-text'>{benefit}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className='section-card'>
          <Text className='section-title'>职位描述</Text>
          <View className='description-box'>
            <Text className='description-text'>{job.description}</Text>
          </View>
        </View>

        <View className='section-card'>
          <Text className='section-title'>公司信息</Text>
          <View className='company-info'>
            <View className='company-header'>
              <View className='company-logo'>🏢</View>
              <View className='company-detail'>
                <Text className='company-name'>{job.company_name}</Text>
                <Text className='company-meta'>{job.company_industry} · {job.company_scale}</Text>
              </View>
            </View>
          </View>
        </View>

        <View className='section-card'>
          <Text className='section-title'>工作地址</Text>
          <View className='address-box'>
            <Text className='address-text'>{job.address}</Text>
          </View>
        </View>

        <View className='bottom-spacing'></View>
      </ScrollView>

      <View className='bottom-bar'>
        <View className='action-btns'>
          <View className='action-btn' onClick={handleChat}>
            <Text className='action-icon'>💬</Text>
            <Text className='action-text'>聊一聊</Text>
          </View>
          <View className='action-btn' onClick={handleCall}>
            <Text className='action-icon'>📞</Text>
            <Text className='action-text'>电话</Text>
          </View>
        </View>
        <View className='apply-btn' onClick={handleApply}>
          <Text className='apply-text'>立即投递</Text>
        </View>
      </View>
    </View>
  )
}

export default JobDetail
