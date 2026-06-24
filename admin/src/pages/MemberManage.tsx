import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Card, Row, Col, Statistic, message } from 'antd';
import { CrownOutlined, DollarOutlined, UserOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

interface MemberPlanItem {
  id: number;
  name: string;
  type: number;
  price: number;
  duration: number;
  description: string;
  status: number;
}

interface OrderItem {
  id: number;
  order_no: string;
  user_name: string;
  plan_name: string;
  amount: number;
  pay_type: string;
  status: number;
  created_at: string;
}

const MemberManage = () => {
  const [activeTab, setActiveTab] = useState<'plans' | 'orders'>('plans');

  const planData: MemberPlanItem[] = [
    {
      id: 1,
      name: '企业基础版',
      type: 2,
      price: 299,
      duration: 30,
      description: '基础AI招聘功能，每月100次AI对话',
      status: 1,
    },
    {
      id: 2,
      name: '企业专业版',
      type: 2,
      price: 999,
      duration: 30,
      description: '专业AI招聘功能，无限AI对话，智能简历筛选',
      status: 1,
    },
    {
      id: 3,
      name: '企业旗舰版',
      type: 2,
      price: 2999,
      duration: 30,
      description: '旗舰AI招聘功能，专属客户经理，定制化服务',
      status: 1,
    },
    {
      id: 4,
      name: '求职VIP',
      type: 1,
      price: 29.9,
      duration: 30,
      description: 'VIP专属推荐，优先展示简历',
      status: 1,
    },
    {
      id: 5,
      name: '求职保就业版',
      type: 1,
      price: 199,
      duration: 90,
      description: '90天保就业，未就业退款',
      status: 1,
    },
  ];

  const orderData: OrderItem[] = [
    {
      id: 1,
      order_no: 'ORD202401150001',
      user_name: '川味居餐饮',
      plan_name: '企业专业版',
      amount: 999,
      pay_type: '微信支付',
      status: 1,
      created_at: '2024-01-15 10:30:00',
    },
    {
      id: 2,
      order_no: 'ORD202401160002',
      user_name: '张三',
      plan_name: '求职VIP',
      amount: 29.9,
      pay_type: '微信支付',
      status: 1,
      created_at: '2024-01-16 14:20:00',
    },
    {
      id: 3,
      order_no: 'ORD202401170003',
      user_name: '海底捞火锅',
      plan_name: '企业旗舰版',
      amount: 2999,
      pay_type: '支付宝',
      status: 1,
      created_at: '2024-01-17 09:15:00',
    },
  ];

  const planColumns: ColumnsType<MemberPlanItem> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 70,
    },
    {
      title: '套餐名称',
      dataIndex: 'name',
      width: 150,
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 100,
      render: (type: number) => (
        <Tag color={type === 1 ? 'blue' : 'purple'}>
          {type === 1 ? '求职者' : '招聘方'}
        </Tag>
      ),
    },
    {
      title: '价格',
      dataIndex: 'price',
      width: 100,
      render: (price: number) => `¥${price}`,
    },
    {
      title: '有效期(天)',
      dataIndex: 'duration',
      width: 100,
    },
    {
      title: '描述',
      dataIndex: 'description',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      render: (status: number) => (
        <Tag color={status === 1 ? 'success' : 'default'}>
          {status === 1 ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: () => (
        <Space>
          <Button type="link" size="small">编辑</Button>
          <Button type="link" size="small">禁用</Button>
        </Space>
      ),
    },
  ];

  const orderColumns: ColumnsType<OrderItem> = [
    {
      title: '订单号',
      dataIndex: 'order_no',
      width: 180,
    },
    {
      title: '用户',
      dataIndex: 'user_name',
      width: 150,
    },
    {
      title: '套餐',
      dataIndex: 'plan_name',
      width: 150,
    },
    {
      title: '金额',
      dataIndex: 'amount',
      width: 100,
      render: (amount: number) => `¥${amount}`,
    },
    {
      title: '支付方式',
      dataIndex: 'pay_type',
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: number) => {
        const statusMap: Record<number, { color: string; text: string }> = {
          0: { color: 'warning', text: '待支付' },
          1: { color: 'success', text: '已支付' },
          2: { color: 'default', text: '已取消' },
          3: { color: 'error', text: '已退款' },
        };
        const info = statusMap[status] || statusMap[0];
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      width: 160,
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      fixed: 'right',
      render: () => (
        <Space>
          <Button type="link" size="small">详情</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>会员管理</h2>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="会员套餐数"
              value={5}
              prefix={<CrownOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="付费用户数"
              value={1256}
              prefix={<UserOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="本月收入"
              value={125680}
              precision={2}
              prefix={<DollarOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Button
            type={activeTab === 'plans' ? 'primary' : 'default'}
            onClick={() => setActiveTab('plans')}
          >
            套餐管理
          </Button>
          <Button
            type={activeTab === 'orders' ? 'primary' : 'default'}
            onClick={() => setActiveTab('orders')}
          >
            订单列表
          </Button>
          {activeTab === 'plans' && (
            <Button type="primary" style={{ float: 'right' }}>
              新增套餐
            </Button>
          )}
        </Space>
      </div>
      {activeTab === 'plans' ? (
        <Table
          columns={planColumns}
          dataSource={planData}
          rowKey="id"
          pagination={{ showSizeChanger: true, showQuickJumper: true }}
          scroll={{ x: 900 }}
        />
      ) : (
        <Table
          columns={orderColumns}
          dataSource={orderData}
          rowKey="id"
          pagination={{ showSizeChanger: true, showQuickJumper: true }}
          scroll={{ x: 1000 }}
        />
      )}
    </div>
  );
};

export default MemberManage;
