import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Input, Select, Modal, message, Switch } from 'antd';
import { SearchOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { getUserList, updateUserStatus } from '@/api';

interface UserItem {
  id: number;
  phone: string;
  nickname: string;
  avatar: string;
  user_type: number;
  member_level: number;
  status: number;
  created_at: string;
}

const UserList = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<UserItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState('');
  const [userType, setUserType] = useState<number | undefined>();
  const [status, setStatus] = useState<number | undefined>();
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserItem | null>(null);

  useEffect(() => {
    fetchData();
  }, [page, pageSize]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res: any = await getUserList({
        page,
        pageSize,
        keyword,
        user_type: userType,
        status,
      });
      if (res.code === 0) {
        setData(res.data.list || []);
        setTotal(res.data.total || 0);
      }
    } catch (error) {
      console.error('获取用户列表失败', error);
      message.error('获取用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(1);
    fetchData();
  };

  const handleReset = () => {
    setKeyword('');
    setUserType(undefined);
    setStatus(undefined);
    setPage(1);
    fetchData();
  };

  const handleStatusChange = async (id: number, newStatus: number) => {
    try {
      const res: any = await updateUserStatus(id, newStatus);
      if (res.code === 0) {
        message.success('状态更新成功');
        fetchData();
      } else {
        message.error(res.message || '操作失败');
      }
    } catch (error) {
      message.error('操作失败');
    }
  };

  const showDetail = (record: UserItem) => {
    setCurrentUser(record);
    setDetailVisible(true);
  };

  const columns: ColumnsType<UserItem> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80,
    },
    {
      title: '头像',
      dataIndex: 'avatar',
      width: 80,
      render: (avatar: string) => (
        <img
          src={avatar || 'https://via.placeholder.com/40'}
          alt="avatar"
          style={{ width: 40, height: 40, borderRadius: '50%' }}
        />
      ),
    },
    {
      title: '昵称',
      dataIndex: 'nickname',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
    },
    {
      title: '用户类型',
      dataIndex: 'user_type',
      render: (type: number) => (
        <Tag color={type === 1 ? 'blue' : 'green'}>
          {type === 1 ? '求职者' : '招聘方'}
        </Tag>
      ),
    },
    {
      title: '会员等级',
      dataIndex: 'member_level',
      render: (level: number) => {
        const colors = ['default', 'gold', 'purple', 'red'];
        const labels = ['普通', 'VIP', '高级VIP', '企业版'];
        return <Tag color={colors[level] || 'default'}>{labels[level] || '普通'}</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: number, record) => (
        <Switch
          checked={status === 1}
          onChange={(checked) => handleStatusChange(record.id, checked ? 1 : 0)}
        />
      ),
    },
    {
      title: '注册时间',
      dataIndex: 'created_at',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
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
      <h2 style={{ marginTop: 0 }}>用户管理</h2>
      <div style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Input
          placeholder="搜索手机号/昵称"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ width: 200 }}
          allowClear
        />
        <Select
          placeholder="用户类型"
          value={userType}
          onChange={setUserType}
          style={{ width: 150 }}
          allowClear
        >
          <Select.Option value={1}>求职者</Select.Option>
          <Select.Option value={2}>招聘方</Select.Option>
        </Select>
        <Select
          placeholder="状态"
          value={status}
          onChange={setStatus}
          style={{ width: 150 }}
          allowClear
        >
          <Select.Option value={1}>正常</Select.Option>
          <Select.Option value={0}>禁用</Select.Option>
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
        scroll={{ x: 1000 }}
      />
      <Modal
        title="用户详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
      >
        {currentUser && (
          <div>
            <p><strong>ID：</strong>{currentUser.id}</p>
            <p><strong>昵称：</strong>{currentUser.nickname}</p>
            <p><strong>手机号：</strong>{currentUser.phone}</p>
            <p><strong>用户类型：</strong>{currentUser.user_type === 1 ? '求职者' : '招聘方'}</p>
            <p><strong>会员等级：</strong>{currentUser.member_level}</p>
            <p><strong>状态：</strong>{currentUser.status === 1 ? '正常' : '禁用'}</p>
            <p><strong>注册时间：</strong>{currentUser.created_at}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default UserList;
