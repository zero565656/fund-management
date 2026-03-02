import { useState, useEffect } from 'react'
import { Card, Table, Button, Modal, Form, Input, InputNumber, Space, Tag, Statistic, Row, Col, message } from 'antd'
import { PlusOutlined, SyncOutlined } from '@ant-design/icons'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

export default function HomePage() {
  const [funds, setFunds] = useState([])
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form] = Form.useForm()
  const navigate = useNavigate()

  useEffect(() => {
    loadFunds()
    loadStats()
  }, [])

  const loadFunds = async () => {
    setLoading(true)
    try {
      const res = await axios.get('/api/funds')
      setFunds(res.data.data || [])
    } catch (error) {
      message.error('加载基金列表失败')
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const res = await axios.get('/api/stats')
      setStats(res.data.data)
    } catch (error) {
      console.error('加载统计失败', error)
    }
  }

  const handleAddFund = async (values) => {
    try {
      await axios.post('/api/funds', values)
      message.success('基金添加成功')
      setIsModalOpen(false)
      form.resetFields()
      loadFunds()
      loadStats()
    } catch (error) {
      message.error(error.response?.data?.error || '添加失败')
    }
  }

  const handleDelete = async (code) => {
    try {
      await axios.delete(`/api/funds/${code}`)
      message.success('基金删除成功')
      loadFunds()
      loadStats()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const columns = [
    {
      title: '基金代码',
      dataIndex: 'code',
      key: 'code',
      render: (code, record) => (
        <a onClick={() => navigate(`/fund/${code}`)}>{code}</a>
      )
    },
    {
      title: '基金名称',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => <Tag>{type}</Tag>
    },
    {
      title: '持有份额',
      dataIndex: 'shares',
      key: 'shares',
      render: (val) => val?.toFixed(2) || '-'
    },
    {
      title: '成本价',
      dataIndex: 'cost_price',
      key: 'cost_price',
      render: (val) => val?.toFixed(4) || '-'
    },
    {
      title: '当前价',
      dataIndex: 'current_price',
      key: 'current_price',
      render: (val) => val?.toFixed(4) || '-'
    },
    {
      title: '盈亏',
      dataIndex: 'profit_loss',
      key: 'profit_loss',
      render: (val) => (
        <span style={{ color: val >= 0 ? '#cf1322' : '#3f8600' }}>
          {val?.toFixed(2) || '0.00'}
        </span>
      )
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => navigate(`/fund/${record.code}`)}>
            详情
          </Button>
          <Button type="link" size="small" danger onClick={() => handleDelete(record.code)}>
            删除
          </Button>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic 
              title="持有基金数" 
              value={stats?.overview?.total_funds || 0} 
              suffix="只"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="总成本" 
              value={(stats?.overview?.total_cost || 0).toFixed(2)} 
              precision={2}
              prefix="¥"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="当前市值" 
              value={(stats?.overview?.total_current || 0).toFixed(2)} 
              precision={2}
              prefix="¥"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="总盈亏" 
              value={(stats?.overview?.total_profit_loss || 0).toFixed(2)} 
              precision={2}
              valueStyle={{ 
                color: (stats?.overview?.total_profit_loss || 0) >= 0 ? '#cf1322' : '#3f8600' 
              }}
              prefix="¥"
            />
          </Card>
        </Col>
      </Row>

      <Card 
        title="基金列表"
        extra={
          <Space>
            <Button icon={<SyncOutlined />} onClick={loadFunds}>刷新</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
              添加基金
            </Button>
          </Space>
        }
      >
        <Table 
          columns={columns} 
          dataSource={funds} 
          rowKey="code"
          loading={loading}
          pagination={{ pageSize: 20 }}
        />
      </Card>

      <Modal
        title="添加基金"
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleAddFund}>
          <Form.Item 
            name="code" 
            label="基金代码" 
            rules={[{ required: true, message: '请输入基金代码' }]}
          >
            <Input placeholder="例如：000001" />
          </Form.Item>
          <Form.Item name="shares" label="持有份额">
            <InputNumber placeholder="0" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="cost_price" label="成本价">
            <InputNumber placeholder="0" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
