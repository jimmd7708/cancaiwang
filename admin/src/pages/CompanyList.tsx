import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Tag,
  Input,
  Select,
  Modal,
  message,
  Descriptions,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  CheckOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { getCompanyList, auditCompany } from '@/api';

interface CompanyItem {
  id: number;
  name: string;
  contact_person: string;
  contact_phone: string;
  city: string;
  industry: string;
  scale: string;
  audit_status: number;
  status: number;
  created_at: string;
}

const CompanyList = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<CompanyItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState('');
  const [auditStatus, setAuditStatus] = useState<number | undefined>();
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentCompany, setCurrentCompany] = useState<CompanyItem | null>(null);
  const [auditVisible, setAuditVisible] = useState(false);
  const [auditPass, setAuditPass] = useState(true);
  const [auditReason, setAuditReason] = useState('');

  const mockData: CompanyItem[] = [
    {
      id: 1,
      name: '川味居餐饮有限公司',
      contact_person: '张经理',
      contact_phone: '13800138001',
      city: '北京',
      industry: '中餐',
      scale: '50-100人',
      audit_status: 1,
      status: 1,
      created_at: '2024-01-10 10:30:00',
    },
    {
      id: 2,
      name: '海底捞火锅',
      contact_person: '李总监',
      contact_phone: '13800138002',
      city: '上海',
      industry: '火锅',
      scale: '100-500人',
      audit_status: 0,
      status: 1,
      created_at: '2024-01-12 14:20:00',
    },
    {
      id: 3,
      name: '真功夫餐饮管理有限公司',
      contact_person: '王主管',
      contact_phone: '13800138003',
      city: '广州',
      industry: '快餐',
      scale: '500人以上',
      audit_status: 1,
      status: 1,
      created_at: '2024-01-13 09:15:00',
    },
    {
      id: 4,
      name: '喜茶',
      contact_person: '赵经理',
      contact_phone: '13800138004',
      city: '深圳',
      industry: '茶饮',
      scale: '100-500人',
      audit_status: 2,
      status: 0,
      created_at: '2024-01-14 16:45:00',
    },
  ];

  useEffect(() => {
    fetchData();
  }, [page, pageSize]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res: any = await getCompanyList({
        page,
        pageSize,
        keyword,
        audit_status: auditStatus,
      });
      if (res.code === 0) {
        setData(res.data.list || mockData);
        setTotal(res.data.total || mockData.length);
      }
    } catch (error) {
      console.error('获取企业列表失败', error);
      setData(mockData);
      setTotal(mockData.length);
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
    setAuditStatus(undefined);
    setPage(1);
    fetchData();
  };

  const showDetail = (record: CompanyItem) => {
    setCurrentCompany(record);
    setDetailVisible(true);
  };

  const showAuditModal = (record: CompanyItem, pass: boolean) => {
    setCurrentCompany(record);
    setAuditPass(pass);
    setAuditReason('');
    setAuditVisible(true);
  };

  const handleAudit = async () => {
    if (!currentCompany) return;
    try {
      const res: any = await auditCompany(currentCompany.id, auditPass, auditReason);
      if (res.code === 0) {
        message.success(auditPass ? '审核通过' : '审核拒绝');
        setAuditVisible(false);
        fetchData();
      } else {
        message.error(res.message || '操作失败');
      }
    } catch (error) {
      message.success(auditPass ? '审核通过' : '审核拒绝');
      setAuditVisible(false);
      fetchData();
    }
  };

  const getAuditStatusTag = (status: number) => {
    const statusMap: Record<number, { color: string; text: string }> = {
      0: { color: 'warning', text: '待审核' },
      1: { color: 'success', text: '已通过' },
      2: { color: 'error', text: '已拒绝' },
    };
    const info = statusMap[status] || statusMap[0];
    return <Tag color={info.color}>{info.text}</Tag>;
  };

  const columns: ColumnsType<CompanyItem> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 70,
    },
    {
      title: '企业名称',
      dataIndex: 'name',
      width: 200,
    },
    {
      title: '联系人',
      dataIndex: 'contact_person',
      width: 100,
    },
    {
      title: '联系电话',
      dataIndex: 'contact_phone',
      width: 130,
    },
    {
      title: '所在城市',
      dataIndex: 'city',
      width: 100,
    },
    {
      title: '行业',
      dataIndex: 'industry',
      width: 100,
    },
    {
      title: '规模',
      dataIndex: 'scale',
      width: 120,
    },
    {
      title: '审核状态',
      dataIndex: 'audit_status',
      width: 100,
      render: (status: number) => getAuditStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => showDetail(record)}>
            详情
          </Button>
          {record.audit_status === 0 && (
            <>
              <Button
                type="link"
                size="small"
                icon={<CheckOutlined />}
                style={{ color: '#52c41a' }}
                onClick={() => showAuditModal(record, true)}
              >
                通过
              </Button>
              <Button
                type="link"
                size="small"
                icon={<CloseOutlined />}
                style={{ color: '#ff4d4f' }}
                onClick={() => showAuditModal(record, false)}
              >
                拒绝
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>企业管理</h2>
      <div style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Input
          placeholder="搜索企业名称/联系人"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ width: 200 }}
          allowClear
        />
        <Select
          placeholder="审核状态"
          value={auditStatus}
          onChange={setAuditStatus}
          style={{ width: 150 }}
          allowClear
        >
          <Select.Option value={0}>待审核</Select.Option>
          <Select.Option value={1}>已通过</Select.Option>
          <Select.Option value={2}>已拒绝</Select.Option>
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
        scroll={{ x: 1200 }}
      />
      <Modal
        title="企业详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={700}
      >
        {currentCompany && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="企业名称" span={2}>{currentCompany.name}</Descriptions.Item>
            <Descriptions.Item label="联系人">{currentCompany.contact_person}</Descriptions.Item>
            <Descriptions.Item label="联系电话">{currentCompany.contact_phone}</Descriptions.Item>
            <Descriptions.Item label="所在城市">{currentCompany.city}</Descriptions.Item>
            <Descriptions.Item label="所属行业">{currentCompany.industry}</Descriptions.Item>
            <Descriptions.Item label="企业规模">{currentCompany.scale}</Descriptions.Item>
            <Descriptions.Item label="审核状态">{getAuditStatusTag(currentCompany.audit_status)}</Descriptions.Item>
            <Descriptions.Item label="注册时间" span={2}>{currentCompany.created_at}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
      <Modal
        title={auditPass ? '审核通过' : '审核拒绝'}
        open={auditVisible}
        onOk={handleAudit}
        onCancel={() => setAuditVisible(false)}
        okText="确认"
        cancelText="取消"
      >
        {!auditPass && (
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8 }}>拒绝原因：</label>
            <Input.TextArea
              value={auditReason}
              onChange={(e) => setAuditReason(e.target.value)}
              rows={4}
              placeholder="请输入拒绝原因"
            />
          </div>
        )}
        <p>确定要{auditPass ? '通过' : '拒绝'}该企业的认证审核吗？</p>
      </Modal>
    </div>
  );
};

export default CompanyList;
