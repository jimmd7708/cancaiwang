import { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic } from 'antd';
import {
  UserOutlined,
  AppstoreOutlined,
  HomeOutlined,
  FileTextOutlined,
  PayCircleOutlined,
  MessageOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { getOverviewStats } from '@/api';

const Dashboard = () => {
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res: any = await getOverviewStats();
      if (res.code === 0) {
        const data = res.data;
        setStats({
          totalUsers: data.total?.users || 0,
          totalJobs: data.total?.jobs || 0,
          totalCompanies: data.total?.companies || 0,
          totalResumes: data.total?.resumes || 0,
          todayUsers: data.today?.users || 0,
          todayJobs: data.today?.jobs || 0,
          todayCompanies: data.today?.companies || 0,
          pendingJobs: data.pending?.jobs || 0,
          pendingCompanies: data.pending?.companies || 0,
        });
      }
    } catch (error) {
      console.error('获取统计数据失败', error);
    } finally {
      setLoading(false);
    }
  };

  const userChartOption = {
    title: { text: '用户增长趋势' },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    },
    yAxis: { type: 'value' },
    series: [
      {
        data: [120, 200, 150, 80, 70, 110, 130],
        type: 'line',
        smooth: true,
      },
    ],
  };

  const jobChartOption = {
    title: { text: '岗位发布统计' },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: ['厨师', '服务员', '收银', '保洁', '领班', '后厨', '其他'],
    },
    yAxis: { type: 'value' },
    series: [
      {
        data: [45, 82, 36, 28, 19, 53, 31],
        type: 'bar',
        color: '#1890ff',
      },
    ],
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>数据概览</h2>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="总用户数"
              value={stats.totalUsers || 0}
              prefix={<UserOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="岗位总数"
              value={stats.totalJobs || 0}
              prefix={<AppstoreOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="企业总数"
              value={stats.totalCompanies || 0}
              prefix={<HomeOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="简历总数"
              value={stats.totalResumes || 0}
              prefix={<FileTextOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="今日营收"
              value={stats.todayRevenue || 0}
              precision={2}
              prefix={<PayCircleOutlined style={{ color: '#f5222d' }} />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="AI对话次数"
              value={stats.aiDialogues || 0}
              prefix={<MessageOutlined style={{ color: '#13c2c2' }} />}
              valueStyle={{ color: '#13c2c2' }}
            />
          </Card>
        </Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card>
            <ReactECharts option={userChartOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card>
            <ReactECharts option={jobChartOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
