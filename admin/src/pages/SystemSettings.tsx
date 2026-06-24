import { useState } from 'react';
import { Card, Form, Input, Switch, Button, message, Divider, Tabs } from 'antd';
import { SettingOutlined, BellOutlined, SafetyOutlined } from '@ant-design/icons';

const { TabPane } = Tabs;

const SystemSettings = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    setTimeout(() => {
      message.success('设置保存成功');
      setLoading(false);
    }, 1000);
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>系统设置</h2>
      <Card>
        <Tabs defaultActiveKey="basic">
          <TabPane tab={<span><SettingOutlined />基础设置</span>} key="basic">
            <Form
              form={form}
              layout="vertical"
              initialValues={{
                site_name: '餐才网管理后台',
                ai_daily_limit: 100,
                ai_model: 'gpt-4',
                enable_voice: true,
                enable_wechat_mini: true,
                enable_douyin_mini: true,
              }}
              style={{ maxWidth: 600 }}
            >
              <Form.Item label="网站名称" name="site_name">
                <Input />
              </Form.Item>
              <Form.Item label="默认AI模型" name="ai_model">
                <Input />
              </Form.Item>
              <Form.Item label="每日AI对话次数限制" name="ai_daily_limit">
                <Input type="number" />
              </Form.Item>
              <Divider />
              <Form.Item label="启用语音交互" name="enable_voice" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item label="启用微信小程序" name="enable_wechat_mini" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item label="启用抖音小程序" name="enable_douyin_mini" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item>
                <Button type="primary" onClick={handleSave} loading={loading}>
                  保存设置
                </Button>
              </Form.Item>
            </Form>
          </TabPane>
          <TabPane tab={<span><BellOutlined />通知设置</span>} key="notification">
            <Form
              layout="vertical"
              initialValues={{
                new_job_notify: true,
                new_company_notify: true,
                new_user_notify: false,
              }}
              style={{ maxWidth: 600 }}
            >
              <Form.Item label="新岗位审核通知" name="new_job_notify" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item label="新企业认证通知" name="new_company_notify" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item label="新用户注册通知" name="new_user_notify" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item>
                <Button type="primary" onClick={handleSave} loading={loading}>
                  保存设置
                </Button>
              </Form.Item>
            </Form>
          </TabPane>
          <TabPane tab={<span><SafetyOutlined />安全设置</span>} key="security">
            <Form
              layout="vertical"
              initialValues={{
                login_fail_limit: 5,
                session_timeout: 30,
                enable_ip_whitelist: false,
              }}
              style={{ maxWidth: 600 }}
            >
              <Form.Item label="登录失败锁定次数" name="login_fail_limit">
                <Input type="number" />
              </Form.Item>
              <Form.Item label="会话超时时间(分钟)" name="session_timeout">
                <Input type="number" />
              </Form.Item>
              <Form.Item label="启用IP白名单" name="enable_ip_whitelist" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item>
                <Button type="primary" onClick={handleSave} loading={loading}>
                  保存设置
                </Button>
              </Form.Item>
            </Form>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default SystemSettings;
