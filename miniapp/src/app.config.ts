export default {
  pages: [
    'pages/index/index',
    'pages/login/index',
    'pages/job-list/index',
    'pages/job-detail/index',
    'pages/mine/index',
    'pages/member/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#FF6B35',
    navigationBarTitleText: '餐才网',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#999999',
    selectedColor: '#FF6B35',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: 'AI找工作'
      },
      {
        pagePath: 'pages/job-list/index',
        text: '岗位'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
}
