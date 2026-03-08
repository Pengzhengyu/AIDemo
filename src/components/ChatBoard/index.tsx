import React, { useRef, useEffect } from 'react';
import { Input, Button, Spin, Avatar, Typography, message } from 'antd';
import { SendOutlined, UserOutlined, RobotOutlined, InfoCircleOutlined, CopyOutlined, StopOutlined } from '@ant-design/icons';
import ResidentFormCard from '../GenerativeUI/ResidentFormCard';
import WeatherCard from '../GenerativeUI/WeatherCard';
import MaintenanceTicket from '../GenerativeUI/MaintenanceTicket';
import { useChatContext } from '../../contexts/ChatContext';
import type { ResidentFormData } from '../../types/schema';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import './markdown.css';

const { Text } = Typography;

const CardContainer: React.FC<{ children: React.ReactNode, delay?: number }> = ({ children, delay = 0 }) => {
  return (
    <div style={{ 
      animation: `slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards`,
      animationDelay: `${delay}s`,
      opacity: 0,
      transform: 'translateY(10px)'
    }}>
      {children}
    </div>
  );
};

const ChatBoard: React.FC = () => {
  const { messages, input, handleInputChange, handleSubmit, isLoading, addSystemMessage, stop } = useChatContext();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const onFormSubmit = (data: ResidentFormData) => {
    addSystemMessage(`数据已录入系统: ${data.name} - ${data.request}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#f9fafb' }}>
      <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0', background: '#fff' }}>
        <h2 style={{ margin: 0, fontSize: '18px' }}>AI Community Worker Assistant</h2>
        <Text type="secondary">智能社区网格员助手</Text>
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
        {messages.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#ccc', marginTop: '100px' }}>
            <RobotOutlined style={{ fontSize: 48, marginBottom: 16 }} />
            <p>你好！我是社区网格员 AI 助手，请问有什么可以帮您？<br/>您可以尝试输入“记录张爷爷的信息”</p>
          </div>
        ) : (
          messages.map(msg => (
            <div key={msg.id} style={{ marginBottom: 24, display: 'flex', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              <Avatar 
                icon={msg.role === 'user' ? <UserOutlined /> : msg.role === 'system' ? <InfoCircleOutlined /> : <RobotOutlined />} 
                style={{ backgroundColor: msg.role === 'user' ? '#1677ff' : msg.role === 'system' ? '#faad14' : '#52c41a', margin: '0 12px' }} 
              />
              <div style={{ maxWidth: '70%' }}>
                {msg.content && (
                  <div className={msg.role !== 'user' ? 'markdown-body' : ''} style={{ 
                    padding: '12px 16px', 
                    borderRadius: 12, 
                    background: msg.role === 'user' ? '#1677ff' : msg.role === 'system' ? '#fffbe6' : '#fff',
                    color: msg.role === 'user' ? '#fff' : '#333',
                    border: msg.role === 'system' ? '1px solid #ffe58f' : '1px solid #f0f0f0',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
                    overflowX: 'auto',
                    maxWidth: '100%'
                  }}>
                    {msg.role === 'user' ? (
                      msg.content
                    ) : (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code({ node, inline, className, children, ...props }: any) {
                            const match = /language-(\w+)/.exec(className || '');
                            return !inline && match ? (
                              <div style={{ borderRadius: 8, overflow: 'hidden', margin: '16px 0', border: '1px solid #30363d', background: '#1e1e1e' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#2d2d2d', padding: '6px 16px', color: '#e1e4e8', fontSize: '12px', borderBottom: '1px solid #1e1e1e' }}>
                                  <span style={{ fontWeight: 600 }}>{match[1]}</span>
                                  <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, transition: 'opacity 0.2s', opacity: 0.7 }} 
                                        onClick={() => {
                                          navigator.clipboard.writeText(String(children).replace(/\n$/, ''));
                                          message.success('代码已复制到剪贴板');
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                                        onMouseLeave={(e) => e.currentTarget.style.opacity = '0.7'}
                                  >
                                    <CopyOutlined /> 复制
                                  </span>
                                </div>
                                <SyntaxHighlighter
                                  {...props}
                                  children={String(children).replace(/\n$/, '')}
                                  style={vscDarkPlus as any}
                                  language={match[1]}
                                  PreTag="div"
                                  customStyle={{ margin: 0, border: 'none', borderRadius: 0, background: '#1e1e1e' }}
                                />
                              </div>
                            ) : (
                              <code {...props} className={className}>
                                {children}
                              </code>
                            );
                          }
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    )}
                  </div>
                )}
                
                {/* 渲染 Generative UI */}
                {msg.toolInvocations?.map((tool) => {
                    const renderCard = () => {
                      if (tool.toolName === 'showResidentForm') {
                        return (
                          <ResidentFormCard 
                            key={tool.toolCallId}
                            initialData={tool.args}
                            onSubmit={onFormSubmit}
                          />
                        );
                      }
                      if (tool.toolName === 'showWeather') {
                        return (
                          <WeatherCard 
                            key={tool.toolCallId}
                            {...tool.args}
                          />
                        );
                      }
                      if (tool.toolName === 'showMaintenance') {
                        return (
                          <MaintenanceTicket 
                            key={tool.toolCallId}
                            {...tool.args}
                          />
                        );
                      }
                      return null;
                    };

                    return (
                      <CardContainer key={tool.toolCallId} delay={msg.content.length > 0 ? 0.3 : 0}>
                        {renderCard()}
                      </CardContainer>
                    );
                })}
              </div>
            </div>
          ))
        )}
        {isLoading && messages.length > 0 && messages[messages.length - 1].role !== 'assistant' && (
          <div style={{ display: 'flex', marginBottom: 24 }}>
            <Avatar icon={<RobotOutlined />} style={{ backgroundColor: '#52c41a', margin: '0 12px' }} />
            <Spin size="small" style={{ marginTop: 8 }} />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ padding: '24px', background: '#fff', borderTop: '1px solid #f0f0f0' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 12, maxWidth: 800, margin: '0 auto' }}>
          <Input 
            size="large" 
            placeholder="输入您要记录的工作内容..." 
            value={input} 
            onChange={handleInputChange} 
            disabled={isLoading}
            style={{ borderRadius: 8 }}
          />
          {isLoading ? (
            <Button 
              size="large" 
              onClick={stop}
              icon={<StopOutlined />} 
              style={{ borderRadius: 8 }}
            >
              中止生成
            </Button>
          ) : (
            <Button 
              type="primary" 
              size="large" 
              htmlType="submit" 
              icon={<SendOutlined />} 
              disabled={!input.trim()}
              style={{ borderRadius: 8 }}
            >
              发送
            </Button>
          )}
        </form>
      </div>
    </div>
  );
};

export default ChatBoard;
