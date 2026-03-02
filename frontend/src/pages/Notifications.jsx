import { useState, useEffect } from 'react'
import { Card, Table, Button, Tag, Space, message, Badge } from 'antd'
import { CheckOutlined, ClearOutlined } from '@ant-design/icons'
import axios from 'axios'
import dayjs from 'dayjs'

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadNotifications()
  }, [])

  const loadNotifications = async () => {
    setLoading(true)
    try {
      const res = await axios.get('/api/notifications')
      setNotifications(res.data.data || [])
      setUnreadCount(res.data.unread_count || 0)
    } catch (error) {
      message.error('加载通知失败')
    } finally {
      setLoading(false)
    }
  }

  const handleMarkRead = async (id) => {
    try {
      await axios.post(`/api/notifications/${id}/read`)
      message.success('已标记为已读')
      loadNotifications()
    } catch (error) {
      message.error('操作失败')
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await axios.post('/api/notifications/read-all')
      message.success('全部标记为已读')
      loadNotifications()
    } catch (error) {
      message.error('操作失败')
    }
  }

  const columns = [
    {
      title: '通知标题',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <Space>
          {record.is_read ? null : <Badge color="red" />}
          {text}
        </Space>
      )
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => {
        const colorMap = {
          info: 'blue',
          success: 'green',
          warning: 'orange',
          error: 'red'
        }
        return <Tag color={colorMap[type] || 'default'}>{type}</Tag>
      }
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (time) => dayjs(time).format('YYYY-MM-DD HH:mm:ss')
    },
    {
      title: '状态',
      dataIndex: 'is_read',
      key: 'is_read',
      render: (isRead) => isRead ? '已读' : '未读'
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        !record.is_read && (
          <Button 
            type="link" 
            size="small" 
            icon={<CheckOutlined />}
            onClick={() => handleMarkRead(record.id)}
          >
            标记已读
          </Button>
        )
      )
    }
  ]

  return (
    <Card 
      title={
        <Space>
          <span>通知中心</span>
          <Badge count={unreadCount} showZero />
        </Space>
      }
      extra={
        <Button 
          icon={<ClearOutlined />} 
          onClick={handleMarkAllRead}
          disabled={unreadCount === 0}
        >
          全部标记已读
        </Button>
      }
    >
      <Table 
        columns={columns} 
        dataSource={notifications} 
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 20 }}
      />
    </Card>
  )
}
