import React from 'react';
import { Card, Timeline, Typography, Tag, Space } from 'antd';
import { ToolOutlined, CheckCircleOutlined, ClockCircleOutlined, UserOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

interface MaintenanceTicketProps {
  ticketId: string;
  status: 'dispatched' | 'pending' | 'resolved';
  desc: string;
}

const MaintenanceTicket: React.FC<MaintenanceTicketProps> = ({ ticketId, status, desc }) => {
  const getStatusTag = () => {
    switch (status) {
      case 'dispatched': return <Tag color="processing">已派单</Tag>;
      case 'resolved': return <Tag color="success">已解决</Tag>;
      default: return <Tag color="default">待处理</Tag>;
    }
  };

  return (
    <Card 
      className="glass-panel assistant" 
      style={{ marginTop: 12, borderRadius: 16, border: '1px solid rgba(0,0,0,0.06)' }}
      bodyStyle={{ padding: '24px' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <Space size={12}>
          <div style={{ background: '#f5f3ff', padding: 8, borderRadius: 10 }}>
            <ToolOutlined style={{ color: '#7c3aed', fontSize: 18 }} />
          </div>
          <div>
            <Title level={5} style={{ margin: 0 }}>报修工单 {ticketId}</Title>
            <Text type="secondary" style={{ fontSize: 12 }}>由 AI 助手自动下发</Text>
          </div>
        </Space>
        {getStatusTag()}
      </div>

      <div style={{ background: '#f9fafb', padding: '12px 16px', borderRadius: 12, marginBottom: 20 }}>
        <Text style={{ fontSize: 13, color: '#4b5563' }}>描述：{desc}</Text>
      </div>

      <Timeline
        items={[
          {
            color: 'green',
            children: (
              <div style={{ fontSize: 13 }}>
                <Text strong>已创建工单</Text>
                <div style={{ color: '#9ca3af', fontSize: 12 }}>刚刚</div>
              </div>
            ),
            dot: <CheckCircleOutlined style={{ fontSize: '14px' }} />,
          },
          {
            color: 'blue',
            children: (
              <div style={{ fontSize: 13 }}>
                <Text strong>自动派单成功</Text>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                  <UserOutlined style={{ fontSize: 12 }} />
                  <Text type="secondary" style={{ fontSize: 12 }}>网格维护员：李师傅</Text>
                </div>
              </div>
            ),
            dot: <ClockCircleOutlined style={{ fontSize: '14px' }} />,
          },
          {
            color: 'gray',
            children: <Text type="secondary" style={{ fontSize: 13 }}>等待师傅上门</Text>,
          },
        ]}
      />
    </Card>
  );
};

export default MaintenanceTicket;
