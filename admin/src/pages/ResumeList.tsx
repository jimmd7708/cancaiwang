import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Input, Select, Modal, message, Descriptions } from 'antd';
import { SearchOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

interface ResumeItem {
  id: number;
  user_name: string;
  phone: string;
  position: string;
  experience: string;
  education: string;
  city: string;
  status: number;
  created_at: string;
}

const ResumeList = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ResumeItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState('');
  const [position, setPosition] = useState<string | undefined>();
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentResume, setCurrentResume] = useState<ResumeItem | null>(null);

  const mockData: ResumeItem[] = [
    {
      id: 1,
      user_name: '张三',
      phone: '13800138001',
      position: '川菜厨师',
      experience: '5-10年',
      education: '高中',
      city: '北京',
      status: 1,
      created_at: '2024-01-15 10:30:00',
    },
    {
      id: 2,
      user_name: '李四',
      phone: '13800138002',
      position: '服务员',
      experience: '1-3年',
      education: '中专',
      city: '上海',
      status: 1,
      created_at: '2024-01-16 14:20:00',
    },
    {
      id: 3,
      user_name: '王五',
      phone: '13800138003',
      position: '收银员',
      experience: '3-5年',
      education: '大专',
      city: '广州',
      status: 1,
      created_at: '2024-01-17 09:15:00',
    },
  ];

  useEffect(() => {
    setData(mockData);
    setTotal(mockData.length);
  }, []);

  const handleSearch = () => {
    setPage(1);
  };

  const handleReset = () => {
    setKeyword('');
    setPosition(undefined);
    setPage(1);
  };

  const showDetail = (record: ResumeItem) => {
    setCurrentResume(record);
    setDetailVisible(true);
  };

  const columns: ColumnsType<ResumeItem> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 70,
    },
    {
      title: '姓名',
      dataIndex: 'user_name',
      width: 100,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      width: 130,
    },
    {
      title: '求职岗位',
      dataIndex: 'position',
      width: 120,
    },
    {
      title: '工作经验',
      dataIndex: 'experience',
      width: 100,
    },
    {
      title: '学历',
      dataIndex: 'education',
      width: 80,
    },
    {
      title: '所在城市',
      dataIndex: 'city',
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      render: (status: number) => (
        <Tag color={status === 1 ? 'success' : 'default'}>
          {status === 1 ? '正常' : '禁用'}
        </Tag>
      ),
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
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => showDetail(record)}>
            详情
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>简历管理</h2>
      <div style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Input
          placeholder="搜索姓名/手机号"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ width: 200 }}
          allowClear
        />
        <Select
          placeholder="求职岗位"
          value={position}
          onChange={setPosition}
          style={{ width: 150 }}
          allowClear
        >
          <Select.Option value="厨师">厨师</Select.Option>
          <Select.Option value="服务员">服务员</Select.Option>
          <Select.Option value="收银">收银</Select.Option>
          <Select.Option value="保洁">保洁</Select.Option>
          <Select.Option value="后厨">后厨</Select.Option>
        </Select>
        <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
          搜索
        </Button>
        <Button icon={<ReloadOutlined />} onClick={handleReset}>
          重置
        </Button>
      </div>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条`,
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
        }}
        scroll={{ x: 1100 }}
      />
      <Modal
        title="简历详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={600}
      >
        {currentResume && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="姓名">{currentResume.user_name}</Descriptions.Item>
            <Descriptions.Item label="手机号">{currentResume.phone}</Descriptions.Item>
            <Descriptions.Item label="求职岗位">{currentResume.position}</Descriptions.Item>
            <Descriptions.Item label="工作经验">{currentResume.experience}</Descriptions.Item>
            <Descriptions.Item label="学历">{currentResume.education}</Descriptions.Item>
            <Descriptions.Item label="所在城市">{currentResume.city}</Descriptions.Item>
            <Descriptions.Item label="创建时间" span={2}>{currentResume.created_at}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default ResumeList;
