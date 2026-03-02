import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Descriptions, Button, Table, Space, message, Tabs, Statistic, Row, Col } from 'antd'
import { ArrowLeftOutlined, SyncOutlined } from '@ant-design/icons'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import axios from 'axios'
import dayjs from 'dayjs'

export default function FundDetail() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [fund, setFund] = useState(null)
  const [netValues, setNetValues] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadFundDetail()
    loadNetValues()
    loadAnnouncements()
  }, [code])

  const loadFundDetail = async () => {
    try {
      const res = await axios.get(`/api/funds/${code}`)
      setFund(res.data.data)
    } catch (error) {
      message.error('加载基金详情失败')
    }
  }

  const loadNetValues = async () => {
    try {
      const res = await axios.get(`/api/funds/${code}/net-values`)
      setNetValues(res.data.data || [])
    } catch (error) {
      console.error('加载净值失败', error)
    }
  }

  const loadAnnouncements = async () => {
    try {
      const res = await axios.get(`/api/funds/${code}/announcements`)
      setAnnouncements(res.data.data || [])
    } catch (error) {
      console.error('加载公告失败', error)
    }
  }

  const handleSync = async () => {
    setLoading(true)
    try {
      await axios.post(`/api/sync/${code}`)
      message.success('数据同步成功')
      loadNetValues()
      loadAnnouncements()
    } catch (error) {
      message.error('同步失败')
    } finally {
      setLoading(false)
    }
  }

  const announcementColumns = [
    {
      title: '公告标题',
      dataIndex: 'title',
      key: 'title'
    },
    {
      title: '发布日期',
      dataIndex: 'publish_date',
      key: 'publish_date',
      render: (date) => dayjs(date).format('YYYY-MM-DD')
    }
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')}>
          返回
        </Button>
        <Button icon={<SyncOutlined />} loading={loading} onClick={handleSync}>
          同步数据
        </Button>
      </Space>

      {fund && (
        <Card style={{ marginBottom: 16 }}>
          <Descriptions title={fund.name} column={3} bordered>
            <Descriptions.Item label="基金代码">{fund.code}</Descriptions.Item>
            <Descriptions.Item label="基金类型">{fund.type}</Descriptions.Item>
            <Descriptions.Item label="持有份额">{fund.holding?.shares?.toFixed(2) || '-'}</Descriptions.Item>
            <Descriptions.Item label="成本价">{fund.holding?.cost_price?.toFixed(4) || '-'}</Descriptions.Item>
            <Descriptions.Item label="当前价">{fund.holding?.current_price?.toFixed(4) || '-'}</Descriptions.Item>
            <Descriptions.Item 
              label="盈亏"
              labelStyle={{ 
                color: (fund.holding?.profit_loss || 0) >= 0 ? '#cf1322' : '#3f8600' 
              }}
              contentStyle={{ 
                color: (fund.holding?.profit_loss || 0) >= 0 ? '#cf1322' : '#3f8600',
                fontWeight: 'bold'
              }}
            >
              {fund.holding?.profit_loss?.toFixed(2) || '0.00'}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      )}

      <Card title="净值走势（近 1 年）" style={{ marginBottom: 16 }}>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={netValues}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(date) => dayjs(date).format('MM-DD')}
            />
            <YAxis />
            <Tooltip 
              labelFormatter={(date) => dayjs(date).format('YYYY-MM-DD')}
              formatter={(value) => [value.toFixed(4), '净值']}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="net_value" 
              name="单位净值" 
              stroke="#1890ff" 
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card title="基金公告">
        <Table 
          columns={announcementColumns} 
          dataSource={announcements} 
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  )
}
