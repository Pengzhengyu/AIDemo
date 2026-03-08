import React from 'react';
import { Card, Typography, Row, Col, Tag, Divider } from 'antd';
import { CloudOutlined, EnvironmentOutlined, InfoCircleOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

interface WeatherProps {
  location: string;
  temp: string;
  condition: string;
  aqi: number;
}

const WeatherCard: React.FC<WeatherProps> = ({ location, temp, condition, aqi }) => {
  return (
    <Card 
      className="glass-panel" 
      style={{ 
        marginTop: 12, 
        border: 'none', 
        background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
        color: '#fff',
        borderRadius: 16
      }}
      bodyStyle={{ padding: '20px' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, color: 'rgba(255,255,255,0.8)' }}>
            <EnvironmentOutlined />
            <Text style={{ color: 'inherit', fontSize: 14 }}>{location}</Text>
          </div>
          <Title level={2} style={{ color: '#fff', margin: 0, fontSize: 36 }}>{temp}°</Title>
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: 500 }}>{condition}</Text>
        </div>
        <CloudOutlined style={{ fontSize: 64, color: 'rgba(255,255,255,0.3)' }} />
      </div>

      <Divider style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '16px 0' }} />

      <Row gutter={16}>
        <Col span={12}>
          <div style={{ background: 'rgba(255,255,255,0.1)', padding: '8px 12px', borderRadius: 12 }}>
            <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, display: 'block' }}>空气质量 (AQI)</Text>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <Title level={5} style={{ color: '#fff', margin: 0 }}>{aqi}</Title>
              <Tag color={aqi < 50 ? 'success' : 'warning'} style={{ border: 'none', margin: 0 }}>
                {aqi < 50 ? '优' : '良'}
              </Tag>
            </div>
          </div>
        </Col>
        <Col span={12}>
          <div style={{ background: 'rgba(255,255,255,0.1)', padding: '8px 12px', borderRadius: 12 }}>
            <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, display: 'block' }}>建议</Text>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
              <InfoCircleOutlined style={{ color: '#fff' }} />
              <Text style={{ color: '#fff', fontSize: 12 }}>适宜出行</Text>
            </div>
          </div>
        </Col>
      </Row>
    </Card>
  );
};

export default WeatherCard;
