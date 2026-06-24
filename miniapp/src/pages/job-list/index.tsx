import { useState, useEffect } from 'react'
import { View, Text, Input, ScrollView, Image } from '@tarojs/components'
import Taro, { usePullDownRefresh, useReachBottom } from '@tarojs/taro'
import { getJobList } from '@/api'
import './index.scss'

interface JobItem {
  id: number
  title: string
  salary_min: number
  salary_max: number
  city: string
  district: string
  category: string
  job_type: string
  company_name: string
  benefits: string[]
  created_at: string
}

const JobList = () => {
  const [list, setList] = useState<JobItem[]>([])
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [noMore, setNoMore] = useState(false)

  const categories = ['全部', '厨师', '服务员', '收银', '保洁', '后厨', '领班', '其他']

  useEffect(() => {
    fetchList()
  }, [category])

  usePullDownRefresh(() => {
    setPage(1)
    setNoMore(false)
    fetchList(true)
  })

  useReachBottom(() => {
    if (!noMore && !loading) {
      setPage((p) => p + 1)
      fetchList()
    }
  })

  const fetchList = async (isRefresh = false) => {
    if (loading) return
    setLoading(true)
    try {
      const currentPage = isRefresh ? 1 : page
      const res: any = await getJobList({
        page: currentPage,
        pageSize,
        keyword,
        category: category === '全部' ? '' : category
      })
      const newList = res?.list || mockJobs
      const newTotal = res?.total || mockJobs.length
      
      if (isRefresh || currentPage === 1) {
        setList(newList)
      } else {
        setList((prev) => [...prev, ...newList])
      }
      setTotal(newTotal)
      setNoMore(newList.length < pageSize)
    } catch (error) {
      setList(mockJobs)
      setTotal(mockJobs.length)
      setNoMore(true)
    } finally {
      setLoading(false)
      if (isRefresh) {
        Taro.stopPullDownRefresh()
      }
    }
  }

  const mockJobs: JobItem[] = [
    {
      id: 1,
      title: '川菜厨师',
      salary_min: 6000,
      salary_max: 10000,
      city: '北京',
      district: '朝阳区',
      category: '厨师',
      job_type: '全职',
      company_name: '川味居餐饮有限公司',
      benefits: ['包吃住', '月休4天', '年终奖'],
      created_at: '2024-01-15'
    },
    {
      id: 2,
      title: '餐厅服务员',
      salary_min: 3500,
      salary_max: 5000,
      city: '上海',
      district: '浦东新区',
      category: '服务员',
      job_type: '全职',
      company_name: '海底捞火锅',
      benefits: ['包吃住', '五险一金', '带薪年假'],
      created_at: '2024-01-16'
    },
    {
      id: 3,
      title: '收银员',
      salary_min: 4000,
      salary_max: 5500,
      city: '广州',
      district: '天河区',
      category: '收银',
      job_type: '全职',
      company_name: '真功夫餐饮',
      benefits: ['月休6天', '餐补', '全勤奖'],
      created_at: '2024-01-17'
    },
    {
      id: 4,
      title: '粤菜厨师长',
      salary_min: 12000,
      salary_max: 18000,
      city: '深圳',
      district: '南山区',
      category: '厨师',
      job_type: '全职',
      company_name: '粤港大酒楼',
      benefits: ['包吃住', '年终奖', '管理奖'],
      created_at: '2024-01-18'
    },
    {
      id: 5,
      title: '保洁阿姨',
      salary_min: 3000,
      salary_max: 3800,
      city: '杭州',
      district: '西湖区',
      category: '保洁',
      job_type: '全职',
      company_name: '绿茶餐厅',
      benefits: ['包吃住', '月休4天'],
      created_at: '2024-01-19'
    },
  ]

  const handleSearch = () => {
    setPage(1)
    setNoMore(false)
    fetchList(true)
  }

  const handleCategoryClick = (cat: string) => {
    setCategory(cat)
    setPage(1)
    setNoMore(false)
  }

  const handleJobClick = (id: number) => {
    Taro.navigateTo({
      url: `/pages/job-detail/index?id=${id}`
    })
  }

  return (
    <View className='job-list-page'>
      <View className='search-bar'>
        <View className='search-box'>
          <Text className='search-icon'>🔍</Text>
          <Input
            className='search-input'
            placeholder='搜索岗位名称、公司'
            value={keyword}
            onInput={(e: any) => setKeyword(e.detail.value)}
            confirmType='search'
            onConfirm={handleSearch}
          />
        </View>
      </View>

      <ScrollView className='category-scroll' scrollX showScrollbar={false}>
        <View className='category-list'>
          {categories.map((cat) => (
            <View
              key={cat}
              className={`category-item ${category === cat || (cat === '全部' && !category) ? 'active' : ''}`}
              onClick={() => handleCategoryClick(cat)}
            >
              <Text className='category-text'>{cat}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <ScrollView className='job-list' scrollY enhanced showScrollbar={false}>
        {list.map((job) => (
          <View
            key={job.id}
            className='job-card'
            onClick={() => handleJobClick(job.id)}
          >
            <View className='job-header'>
              <Text className='job-title'>{job.title}</Text>
              <Text className='job-salary'>{job.salary_min}-{job.salary_max}</Text>
            </View>
            <View className='job-info'>
              <Text className='job-location'>📍 {job.city} · {job.district}</Text>
              <Text className='job-type'>{job.job_type}</Text>
            </View>
            <View className='job-company'>
              <Text className='company-name'>{job.company_name}</Text>
            </View>
            <View className='job-benefits'>
              {job.benefits.map((benefit, index) => (
                <Text key={index} className='benefit-tag'>{benefit}</Text>
              ))}
            </View>
          </View>
        ))}

        {loading && (
          <View className='loading-more'>
            <Text className='loading-text'>加载中...</Text>
          </View>
        )}

        {noMore && list.length > 0 && (
          <View className='no-more'>
            <Text className='no-more-text'>没有更多了</Text>
          </View>
        )}

        {list.length === 0 && !loading && (
          <View className='empty'>
            <Text className='empty-icon'>📭</Text>
            <Text className='empty-text'>暂无相关岗位</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

export default JobList
