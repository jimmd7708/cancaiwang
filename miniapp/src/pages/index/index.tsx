import { useState, useRef, useEffect } from 'react'
import { View, Text, Input, ScrollView, Image, Button } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { sendDialogueMessage } from '@/api'
import useUserStore from '@/store/user'
import './index.scss'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  type: 'text' | 'voice'
  jobRecommendations?: any[]
  timestamp: Date
}

const Index = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: '你好！我是餐才网AI招聘助手🎯\n\n你可以直接告诉我你想找什么样的工作，比如：\n• "我想在北京找一份厨师工作，月薪8000以上"\n• "我在成都，想找服务员的工作"\n• "有什么川菜厨师的岗位吗？"\n\n点击下方麦克风图标，用语音说更方便哦！',
      type: 'text',
      timestamp: new Date()
    }
  ])
  const [inputText, setInputText] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const scrollViewRef = useRef<any>(null)
  const isLogin = useUserStore((state) => state.isLogin)
  const recorderManager = useRef<any>(null)
  const innerAudioContext = useRef<any>(null)

  useDidShow(() => {
    if (!isLogin) {
      Taro.navigateTo({ url: '/pages/login/index' })
    }
  })

  useEffect(() => {
    recorderManager.current = Taro.getRecorderManager()
    innerAudioContext.current = Taro.createInnerAudioContext()

    if (recorderManager.current) {
      recorderManager.current.onStop((res: any) => {
        console.log('录音结束', res)
        handleVoiceMessage(res.tempFilePath)
      })

      recorderManager.current.onError((err: any) => {
        console.error('录音错误', err)
        setIsRecording(false)
        Taro.showToast({ title: '录音失败', icon: 'none' })
      })
    }

    return () => {
      if (innerAudioContext.current) {
        innerAudioContext.current.destroy()
      }
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    setTimeout(() => {
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollToLower = true
      }
    }, 100)
  }

  const handleSend = async () => {
    if (!inputText.trim()) return
    if (!isLogin) {
      Taro.navigateTo({ url: '/pages/login/index' })
      return
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText,
      type: 'text',
      timestamp: new Date()
    }

    setMessages((prev) => [...prev, userMessage])
    setInputText('')
    setIsLoading(true)

    try {
      const res: any = await sendDialogueMessage(inputText)
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: res.message || '好的，我来帮你找相关工作。',
        type: 'text',
        jobRecommendations: res.jobs || [],
        timestamp: new Date()
      }
      setMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '抱歉，我遇到了一些问题，请稍后再试。',
        type: 'text',
        timestamp: new Date()
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleVoiceStart = () => {
    if (!isLogin) {
      Taro.navigateTo({ url: '/pages/login/index' })
      return
    }
    setIsRecording(true)
    if (recorderManager.current) {
      recorderManager.current.start({
        duration: 60000,
        sampleRate: 44100,
        numberOfChannels: 1,
        encodeBitRate: 192000,
        format: 'mp3'
      })
    }
    Taro.showToast({ title: '正在录音...', icon: 'none' })
  }

  const handleVoiceEnd = () => {
    setIsRecording(false)
    if (recorderManager.current) {
      recorderManager.current.stop()
    }
  }

  const handleVoiceMessage = async (filePath: string) => {
    setIsLoading(true)
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: '[语音消息]',
      type: 'voice',
      timestamp: new Date()
    }
    setMessages((prev) => [...prev, userMessage])

    try {
      const res: any = await sendDialogueMessage(filePath, 'voice')
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: res.message || '好的，我来帮你找相关工作。',
        type: 'text',
        jobRecommendations: res.jobs || [],
        timestamp: new Date()
      }
      setMessages((prev) => [...prev, assistantMessage])

      if (res.voiceUrl) {
        playVoice(res.voiceUrl)
      }
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '抱歉，语音识别失败，请用文字输入。',
        type: 'text',
        timestamp: new Date()
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const playVoice = (url: string) => {
    if (innerAudioContext.current) {
      innerAudioContext.current.src = url
      innerAudioContext.current.play()
    }
  }

  const handleJobClick = (jobId: number) => {
    Taro.navigateTo({
      url: `/pages/job-detail/index?id=${jobId}`
    })
  }

  const quickQuestions = [
    '附近有什么厨师工作？',
    '我想找服务员的工作',
    '月薪5000以上的岗位',
    '包吃住的工作有吗？'
  ]

  const handleQuickQuestion = (question: string) => {
    setInputText(question)
  }

  return (
    <View className='chat-container'>
      <View className='chat-header'>
        <View className='header-content'>
          <View className='ai-avatar'>🤖</View>
          <View className='header-info'>
            <Text className='header-title'>AI招聘助手</Text>
            <Text className='header-status'>在线 · 随时为您服务</Text>
          </View>
        </View>
      </View>

      <ScrollView
        className='chat-messages'
        scrollY
        scrollIntoView='msg-bottom'
        enhanced
        showScrollbar={false}
      >
        {messages.map((msg) => (
          <View
            key={msg.id}
            className={`message-item ${msg.role === 'user' ? 'user-message' : 'assistant-message'}`}
          >
            {msg.role === 'assistant' && (
              <View className='message-avatar ai'>🤖</View>
            )}
            <View className='message-bubble'>
              <Text className='message-text'>{msg.content}</Text>
              
              {msg.jobRecommendations && msg.jobRecommendations.length > 0 && (
                <View className='job-recommendations'>
                  <Text className='rec-title'>💼 为你推荐以下岗位</Text>
                  {msg.jobRecommendations.map((job: any) => (
                    <View
                      key={job.id}
                      className='job-card'
                      onClick={() => handleJobClick(job.id)}
                    >
                      <View className='job-card-header'>
                        <Text className='job-title'>{job.title}</Text>
                        <Text className='job-salary'>{job.salary_min}-{job.salary_max}</Text>
                      </View>
                      <View className='job-card-info'>
                        <Text className='job-company'>{job.company_name}</Text>
                        <Text className='job-location'>📍 {job.city}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
            {msg.role === 'user' && (
              <View className='message-avatar user'>👤</View>
            )}
          </View>
        ))}

        {isLoading && (
          <View className='message-item assistant-message'>
            <View className='message-avatar ai'>🤖</View>
            <View className='message-bubble typing'>
              <Text className='typing-dots'>
                <Text className='dot'>●</Text>
                <Text className='dot'>●</Text>
                <Text className='dot'>●</Text>
              </Text>
            </View>
          </View>
        )}

        <View id='msg-bottom' className='scroll-bottom'></View>
      </ScrollView>

      {messages.length <= 1 && (
        <View className='quick-questions'>
          <Text className='quick-title'>试试这么说：</Text>
          <View className='quick-list'>
            {quickQuestions.map((q, index) => (
              <View
                key={index}
                className='quick-item'
                onClick={() => handleQuickQuestion(q)}
              >
                <Text className='quick-text'>{q}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View className='chat-input'>
        <Input
          className='input-field'
          placeholder='说说你想找什么样的工作...'
          value={inputText}
          onInput={(e: any) => setInputText(e.detail.value)}
          confirmType='send'
          onConfirm={handleSend}
        />
        <View
          className={`voice-btn ${isRecording ? 'recording' : ''}`}
          onTouchStart={handleVoiceStart}
          onTouchEnd={handleVoiceEnd}
        >
          <Text className='voice-icon'>🎤</Text>
        </View>
        <View
          className='send-btn'
          onClick={handleSend}
        >
          <Text className='send-text'>发送</Text>
        </View>
      </View>

      {isRecording && (
        <View className='recording-overlay'>
          <View className='recording-modal'>
            <View className='recording-wave'>
              <View className='wave-bar'></View>
              <View className='wave-bar'></View>
              <View className='wave-bar'></View>
              <View className='wave-bar'></View>
              <View className='wave-bar'></View>
            </View>
            <Text className='recording-text'>正在聆听...</Text>
            <Text className='recording-hint'>松开手指结束录音</Text>
          </View>
        </View>
      )}
    </View>
  )
}

export default Index
