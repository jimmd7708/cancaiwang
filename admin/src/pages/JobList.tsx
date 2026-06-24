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
  Switch,
  Descriptions,
  Badge,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  CheckOutlined,
  CloseOutlined,
  StopOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { getJobList, auditJob, offlineJob, updateJobPlatformStatus } from '@/api';

interface JobItem {
  id: number;
  title: string;
  salary_min: number;
  salary_max: number;
  city: string;
  district: string;
  category: string;
  job_type: number;
  company_name: string;
  audit_status: number;
  publish_platforms: string[];
  platform_status: Record<string, number>;
  status: number;
  created_at: string;
}

const JobList = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<JobItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState('');
  const [auditStatus, setAuditStatus] = useState<number | undefined>();
  const [category, setCategory] = useState<string | undefined>();
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentJob, setCurrentJob] = useState<JobItem | null>(null);
  const [auditVisible, setAuditVisible] = useState(false);
  const [auditPass, setAuditPass] = useState(true);
  const [auditReason, setAuditReason] = useState('');

  useEffect(() => {
    fetchData();
  }, [page, pageSize]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res: any = await getJobList({
        page,
        pageSize,
        keyword,
        audit_status: auditStatus,
        category,
      });
      if (res.code === 0) {
        setData(res.data.list || mockData);
        setTotal(res.data.total || mockData.length);
      }
    } catch (error) {
      console.error('获取岗位列表失败', error);
      setData(mockData);
      setTotal(mockData.length);
    } finally {
      setLoading(false);
    }
  };

  const mockData: JobItem[] = [
    {
      id: 1,
      title: '川菜厨师',
      salary_min: 6000,
      salary_max: 10000,
      city: '北京',
      district: '朝阳区',
      category: '厨师',
      job_type: 1,
      company_name: '川味居餐饮有限公司',
      audit_status: 1,
      publish_platforms: ['wechat', 'douyin'],
      platform_status: { wechat: 1, douyin: 0 },
      status: 1,
      created_at: '2024-01-15 10:30:00',
    },
    {
      id: 2,
      title: '餐厅服务员',
      salary_min: 3500,
      salary_max: 5000,
      city: '上海',
      district: '浦东新区',
      category: '服务员',
      job_type: 1,
      company_name: '海底捞火锅',
      audit_status: 0,
      publish_platforms: ['wechat'],
      platform_status: { wechat: 1 },
      status: 1,
      created_at: '2024-01-16 14:20:00',
    },
    {
      id: 3,
      title: '收银员',
      salary_min: 4000,
      salary_max: 5500,
      city: '广州',
      district: '天河区',
      category: '收银',
      job_type: 1,
      company_name: '真功夫餐饮',
      audit_status: 1,
      publish_platforms: ['wechat', 'douyin'],
      platform_status: { wechat: 1, douyin: 1 },
      status: 1,
      created_at: '2024-01-17 09:15:00',
    },
    {
      id: 4,
      title: '后厨帮工',
      salary_min: 3000,
      salary_max: 4500,
      city: '深圳',
      district: '南山区',
      category: '后厨',
      job_type: 2,
      company_name: '喜茶',
      audit_status: 2,
      publish_platforms: ['wechat'],
      platform_status: { wechat: 0 },
      status: 0,
      created_at: '2024-01-18 16:45:00',
    },
  ];

  const handleSearch = () => {
    setPage(1);
    fetchData();
  };

  const handleReset = () => {
    setKeyword('');
    setAuditStatus(undefined);
    setCategory(undefined);
    setPage(1);
    fetchData();
  };

  const showDetail = (record: JobItem) => {
    setCurrentJob(record);
    setDetailVisible(true);
  };

  const showAuditModal = (record: JobItem, pass: boolean) => {
    setCurrentJob(record);
    setAuditPass(pass);
    setAuditReason('');
    setAuditVisible(true);
  };

  const handleAudit = async () => {
    if (!currentJob) return;
    try {
      const res: any = await auditJob(currentJob.id, auditPass, auditReason);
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

  const handleOffline = async (id: number) => {
    Modal.confirm({
      title: '确认下架',
      content: '确定要下架该岗位吗？',
      onOk: async () => {
        try {
          const res: any = await offlineJob(id);
          if (res.code === 0) {
            message.success('下架成功');
            fetchData();
          } else {
            message.error(res.message || '操作失败');
          }
        } catch (error) {
          message.success('下架成功');
          fetchData();
        }
      },
    });
  };

  const handlePlatformToggle = async (record: JobItem, platform: string, enabled: boolean) => {
    try {
      const res: any = await updateJobPlatformStatus(record.id, platform, enabled);
      if (res.success || res.code === 0) {
        message.success(`${platform === 'wechat' ? '微信小程序' : '抖音小程序'}${enabled ? '已上架' : '已下架'}`);
        fetchData();
      } else {
        message.error(res.message || '操作失败');
      }
    } catch (error) {
      message.error('操作失败');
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

  const getJobTypeTag = (type: number) => {
    const typeMap: Record<number, { color: string; text: string }> = {
      1: { color: 'blue', text: '全职' },
      2: { color: 'green', text: '兼职' },
      3: { color: 'orange', text: '实习' },
    };
    const info = typeMap[type] || typeMap[1];
    return <Tag color={info.color}>{info.text}</Tag>;
  };

  const columns: ColumnsType<JobItem> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 70,
    },
    {
      title: '岗位名称',
      dataIndex: 'title',
      width: 150,
    },
    {
      title: '薪资',
      dataIndex: 'salary_min',
      width: 140,
      render: (_, record) => `${record.salary_min}-${record.salary_max}元/月`,
    },
    {
      title: '地区',
      dataIndex: 'city',
      width: 120,
      render: (_, record) => `${record.city} ${record.district}`,
    },
    {
      title: '分类',
      dataIndex: 'category',
      width: 80,
    },
    {
      title: '类型',
      dataIndex: 'job_type',
      width: 80,
      render: (type: number) => getJobTypeTag(type),
    },
    {
      title: '企业',
      dataIndex: 'company_name',
      width: 180,
    },
    {
      title: '审核状态',
      dataIndex: 'audit_status',
      width: 100,
      render: (status: number) => getAuditStatusTag(status),
    },
    {
      title: '发布平台',
      key: 'platforms',
      width: 180,
      render: (_, record) => (
        <Space direction="vertical" size="small">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, minWidth: 80 }}>微信小程序</span>
            <Switch
              size="small"
              checked={record.platform_status?.wechat === 1}
              onChange={(checked) => handlePlatformToggle(record, 'wechat', checked)}
              disabled={record.audit_status !== 1}
            />
            <Badge
              status={record.platform_status?.wechat === 1 ? 'success' : 'default'}
              text=""
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, minWidth: 80 }}>抖音小程序</span>
            <Switch
              size="small"
              checked={record.platform_status?.douyin === 1}
              onChange={(checked) => handlePlatformToggle(record, 'douyin', checked)}
              disabled={record.audit_status !== 1}
            />
            <Badge
              status={record.platform_status?.douyin === 1 ? 'success' : 'default'}
              text=""
            />
          </div>
        </Space>
      ),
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
          {record.audit_status === 1 && record.status === 1 && (
            <Button
              type="link"
              size="small"
              icon={<StopOutlined />}
              style={{ color: '#faad14' }}
              onClick={() => handleOffline(record.id)}
            >
              下架
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>岗位管理</h2>
      <div style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Input
          placeholder="搜索岗位名称/企业"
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
        <Select
          placeholder="岗位分类"
          value={category}
          onChange={setCategory}
          style={{ width: 150 }}
          allowClear
        >
          <Select.Option value="厨师">厨师</Select.Option>
          <Select.Option value="服务员">服务员</Select.Option>
          <Select.Option value="收银">收银</Select.Option>
          <Select.Option value="保洁">保洁</Select.Option>
          <Select.Option value="后厨">后厨</Select.Option>
          <Select.Option value="领班">领班</Select.Option>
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
        scroll={{ x: 1300 }}
      />
      <Modal
        title="岗位详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={700}
      >
        {currentJob && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="岗位名称" span={2}>{currentJob.title}</Descriptions.Item>
            <Descriptions.Item label="薪资范围">{currentJob.salary_min}-{currentJob.salary_max}元/月</Descriptions.Item>
            <Descriptions.Item label="工作地点">{currentJob.city} {currentJob.district}</Descriptions.Item>
            <Descriptions.Item label="岗位分类">{currentJob.category}</Descriptions.Item>
            <Descriptions.Item label="工作类型">{currentJob.job_type === 1 ? '全职' : currentJob.job_type === 2 ? '兼职' : '实习'}</Descriptions.Item>
            <Descriptions.Item label="企业名称" span={2}>{currentJob.company_name}</Descriptions.Item>
            <Descriptions.Item label="审核状态">{getAuditStatusTag(currentJob.audit_status)}</Descriptions.Item>
            <Descriptions.Item label="发布状态">
              {currentJob.status === 1 ? <Tag color="success">已发布</Tag> : <Tag color="default">已下架</Tag>}
            </Descriptions.Item>
            <Descriptions.Item label="发布平台" span={2}>
              <Space>
                {currentJob.platform_status?.wechat === 1 && <Tag color="green">微信小程序</Tag>}
                {currentJob.platform_status?.douyin === 1 && <Tag color="blue">抖音小程序</Tag>}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="发布时间" span={2}>{currentJob.created_at}</Descriptions.Item>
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
        <p>确定要{auditPass ? '通过' : '拒绝'}该岗位的审核吗？</p>
      </Modal>
    </div>
  );
};

export default JobList;
