import React, { useState } from 'react';
import { Card, Form, Input, InputNumber, Button, Result, Typography } from 'antd';
import type { ResidentFormData } from '../../types/schema';

const { Text } = Typography;

interface ResidentFormCardProps {
  initialData?: Partial<ResidentFormData>;
  onSubmit: (data: ResidentFormData) => void;
  isCompleted?: boolean;
}

const ResidentFormCard: React.FC<ResidentFormCardProps> = ({ initialData, onSubmit, isCompleted = false }) => {
  const [form] = Form.useForm();
  const [submitted, setSubmitted] = useState(isCompleted);

  const handleFinish = (values: ResidentFormData) => {
    setSubmitted(true);
    onSubmit(values);
  };

  if (submitted) {
    return (
      <Card size="small" style={{ maxWidth: 400, margin: '16px 0', borderColor: '#52c41a' }}>
        <Result
          status="success"
          title="数据已录入系统"
          subTitle={
            <div style={{ textAlign: 'left', marginTop: 16 }}>
              <Text strong>姓名：</Text> <Text keyboard>{form.getFieldValue('name') || initialData?.name}</Text>
              <br />
              <Text strong>服务诉求：</Text> <Text keyboard>{form.getFieldValue('request') || initialData?.request}</Text>
            </div>
          }
        />
      </Card>
    );
  }

  return (
    <Card title="📄 录入居民信息" size="small" style={{ maxWidth: 400, margin: '16px 0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
      <Form
        form={form}
        layout="vertical"
        initialValues={initialData}
        onFinish={handleFinish}
      >
        <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
          <Input placeholder="例如：张爷爷" />
        </Form.Item>
        <Form.Item name="age" label="年龄">
          <InputNumber style={{ width: '100%' }} placeholder="例如：75" />
        </Form.Item>
        <Form.Item name="phone" label="联系电话">
          <Input placeholder="输入电话号码" />
        </Form.Item>
        <Form.Item name="address" label="居住地址">
          <Input placeholder="输入详细地址" />
        </Form.Item>
        <Form.Item name="request" label="服务诉求" rules={[{ required: true, message: '请输入服务诉求' }]}>
          <Input.TextArea placeholder="例如：需要定期上门测量血压" rows={3} />
        </Form.Item>
        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Button type="primary" htmlType="submit">
            确认并提交系统
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default ResidentFormCard;
