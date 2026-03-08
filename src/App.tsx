import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout, Button, List } from 'antd';
import { PlusOutlined, MessageOutlined } from '@ant-design/icons';
import ChatBoard from './components/ChatBoard';
import { ChatProvider, useChatContext } from './contexts/ChatContext';
import './App.css';

const { Sider, Content } = Layout;

function AppContent() {
  const { sessions, activeSessionId, switchSession, createNewSession } = useChatContext();

  return (
    <Layout className="app-container">
      <Sider width={280} theme="light" style={{ borderRight: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column' }}>
        <div className="sider-header" style={{ padding: '16px', borderBottom: '1px solid #f0f0f0' }}>
          <Button type="primary" block icon={<PlusOutlined />} onClick={createNewSession}>
            新建会话
          </Button>
        </div>
        <div className="sider-content" style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
          <List
            dataSource={sessions}
            renderItem={session => (
              <List.Item
                onClick={() => switchSession(session.id)}
                style={{
                  padding: '12px 16px',
                  cursor: 'pointer',
                  borderRadius: '8px',
                  background: session.id === activeSessionId ? '#e6f4ff' : 'transparent',
                  border: 'none',
                  marginBottom: '4px',
                  transition: 'background 0.3s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                  <MessageOutlined style={{ marginRight: '12px', color: session.id === activeSessionId ? '#1677ff' : '#8c8c8c' }} />
                  <div style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: session.id === activeSessionId ? '#1677ff' : '#333', fontSize: '14px' }}>
                    {session.title}
                  </div>
                </div>
              </List.Item>
            )}
          />
        </div>
      </Sider>
      <Layout>
        <Content style={{ background: '#fff', display: 'flex', flexDirection: 'column', height: '100vh' }}>
          <Routes>
            <Route path="/" element={<ChatBoard />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ChatProvider>
        <AppContent />
      </ChatProvider>
    </BrowserRouter>
  );
}

export default App;
