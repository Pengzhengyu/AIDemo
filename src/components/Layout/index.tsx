import React from 'react';
import { Layout as AntdLayout, Button, List, Typography } from 'antd';
import { PlusOutlined, MessageOutlined, DeleteOutlined } from '@ant-design/icons';
import { useChatContext } from '../../contexts/ChatContext';
import { Routes, Route } from 'react-router-dom';
import ChatBoard from '../ChatBoard';

const { Sider, Content } = AntdLayout;
const { Text } = Typography;

const AppLayout: React.FC = () => {
  const { sessions, activeSessionId, switchSession, createNewSession, deleteSession } = useChatContext();

  return (
    <AntdLayout className="app-container">
      {/* 侧边会话栏 */}
      <Sider 
        width={280} 
        theme="light" 
        className="glass-panel" 
        style={{ marginRight: 16, borderRight: 'none', background: 'transparent' }}
      >
        <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
          <h1 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 16px 0', letterSpacing: '-0.5px' }}>
            <span style={{ 
              background: 'linear-gradient(45deg, #4f46e5, #ec4899)', 
              WebkitBackgroundClip: 'text', 
              WebkitTextFillColor: 'transparent' 
            }}>AI Assistant</span>
          </h1>
          <Button 
            type="primary" 
            block 
            icon={<PlusOutlined />} 
            onClick={createNewSession}
            className="new-chat-btn"
          >
            开启新对话
          </Button>
        </div>
        
        <div className="sider-content" style={{ flex: 1, overflowY: 'auto', padding: '16px 12px' }}>
          <Text type="secondary" style={{ fontSize: 12, padding: '0 8px', marginBottom: 8, display: 'block', fontWeight: 500 }}>
            最近历史记录
          </Text>
          <List
            dataSource={sessions}
            renderItem={session => (
              <List.Item
                onClick={() => switchSession(session.id)}
                className={`session-item ${session.id === activeSessionId ? 'active' : ''}`}
                style={{
                  padding: '12px 14px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                  <MessageOutlined style={{ 
                    marginRight: '12px', 
                    fontSize: 16,
                    color: session.id === activeSessionId ? 'var(--primary-color)' : '#9ca3af' 
                  }} />
                  <div style={{ 
                    flex: 1, 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis', 
                    whiteSpace: 'nowrap', 
                    color: session.id === activeSessionId ? '#111827' : '#4b5563', 
                    fontSize: '14px',
                    fontWeight: session.id === activeSessionId ? 600 : 400
                  }}>
                    {session.title}
                  </div>
                  {/* 删除按钮 */}
                  {sessions.length > 1 && (
                    <div 
                      className="delete-icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        // 如果未实现 deleteSession 时先忽略，后续会在 hook 中补全
                        if(deleteSession) deleteSession(session.id);
                      }}
                      style={{
                        padding: 4,
                        opacity: session.id === activeSessionId ? 0.7 : 0,
                        color: '#ef4444',
                        cursor: 'pointer',
                        transition: 'opacity 0.2s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                      onMouseLeave={e => e.currentTarget.style.opacity = session.id === activeSessionId ? '0.7' : '0'}
                    >
                      <DeleteOutlined />
                    </div>
                  )}
                </div>
              </List.Item>
            )}
          />
        </div>
      </Sider>

      {/* 聊天主界面区域 */}
      <AntdLayout style={{ background: 'transparent' }}>
        <Content className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Routes>
            <Route path="/*" element={<ChatBoard />} />
          </Routes>
        </Content>
      </AntdLayout>
    </AntdLayout>
  );
};

export default AppLayout;
