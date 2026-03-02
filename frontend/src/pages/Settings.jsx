import { Card, Form, Switch, Button, message, Divider } from 'antd'
import { SaveOutlined } from '@ant-design/icons'

export default function Settings() {
  const [form] = Form.useForm()

  const handleSave = async (values) => {
    // TODO: 保存设置到后端
    console.log('保存设置:', values)
    message.success('设置已保存')
  }

  return (
    <Card title="系统设置">
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSave}
        initialValues={{
          auto_sync: true,
          sync_time: '18:00',
          notification_enabled: true
        }}
      >
        <Form.Item 
          name="auto_sync" 
          label="自动同步净值"
          valuePropName="checked"
        >
          <Switch checkedChildren="开启" unCheckedChildren="关闭" />
        </Form.Item>

        <Form.Item 
          name="sync_time" 
          label="每日同步时间"
        >
          <input 
            type="time" 
            className="ant-input" 
            style={{ width: 200 }}
          />
        </Form.Item>

        <Divider />

        <Form.Item 
          name="notification_enabled" 
          label="通知提醒"
          valuePropName="checked"
        >
          <Switch checkedChildren="开启" unCheckedChildren="关闭" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
            保存设置
          </Button>
        </Form.Item>
      </Form>
    </Card>
  )
}
