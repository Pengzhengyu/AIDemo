import { useState, useCallback, useRef } from 'react';
import type { Message, Session } from '../types/schema';

export const useMockChat = () => {
  const [sessions, setSessions] = useState<Session[]>([
    {
      id: 'default',
      title: '默认会话',
      messages: [],
      updatedAt: Date.now()
    }
  ]);
  const [activeSessionId, setActiveSessionId] = useState<string>('default');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // 取消之前的生成任务如果切换了会话
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
  const messages = activeSession.messages;

  const updateSessionMessages = useCallback((sessionId: string, newMessages: Message[] | ((prev: Message[]) => Message[])) => {
    setSessions(prev => prev.map(s => {
      if (s.id === sessionId) {
        const updatedMsgs = typeof newMessages === 'function' ? newMessages(s.messages) : newMessages;
        return {
          ...s,
          messages: updatedMsgs,
          updatedAt: Date.now(),
          title: s.title === '默认会话' && updatedMsgs.length > 0 && updatedMsgs[0].role === 'user' 
            ? updatedMsgs[0].content.slice(0, 10) + '...'
            : s.title
        };
      }
      return s;
    }));
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setInput(e.target.value);
  };

  const createNewSession = useCallback(() => {
    const newSession: Session = {
      id: Date.now().toString(),
      title: '新会话',
      messages: [],
      updatedAt: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  }, []);

  const switchSession = useCallback((id: string) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsLoading(false);
    setActiveSessionId(id);
  }, []);

  const stop = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsLoading(false);
  }, []);

  const append = useCallback(async (msg: { role: Message['role'], content: string }) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const currentSessionId = activeSessionId;
    const newUserMsg: Message = {
      id: Date.now().toString(),
      role: msg.role,
      content: msg.content,
    };
    
    updateSessionMessages(currentSessionId, prev => [...prev, newUserMsg]);
    setIsLoading(true);

    // Mock API Delay
    setTimeout(() => {
      if (controller.signal.aborted) return;

      let responseContent = '';
      let toolInvocations: Message['toolInvocations'] = undefined;

      const userContent = msg.content.toLowerCase();
      if (userContent.includes('张爷爷')) {
        responseContent = '好的，我这就为您调出张爷爷的信息录入表单：';
        toolInvocations = [
          {
            state: 'call',
            toolCallId: 'call_' + Date.now(),
            toolName: 'showResidentForm',
            args: {
              name: '张爷爷',
              age: 75,
              request: '需要定期上门测量血压'
            }
          }
        ];
      } else if (userContent.includes('效果') || userContent.includes('markdown') || userContent.includes('表格')) {
        responseContent = `好的，这是为您展示的 Markdown 渲染效果：\n\n### 1. 结构与排版\n支持**粗体**、*斜体*，还可以引入特殊的行内高亮 \`highlight\`：\n\n> 这是一段引用块，日常用于展示社区通知或强调性的文字说明。\n\n### 2. 代码高亮支持\n下面是一段典型的多行代码块渲染（带有语法高亮）：\n\`\`\`typescript\ninterface CommunityTask {\n  title: string;\n  status: 'pending' | 'resolved';\n}\n\nconst resolveTask = (task: CommunityTask) => {\n  console.log(\`✅ 任务已处理：\${task.title}\`);\n};\n\`\`\`\n\n### 3. 数据表格\n复杂的排查数据也能清晰呈现：\n\n| 姓名   | 房号   | 诉求类型   | 状态     |\n| :----- | :----- | :--------- | :------- |\n| 张建国 | 3- 402 | 独居看望   | **待办** |\n| 李芬   | 5- 101 | 报修暖气   | 解决     |\n| 王五   | 1- 602 | 补办出入证 | 解决     |\n\n希望这些格式能帮助您更好地展示信息！`;
      } else {
        responseContent = '我收到了您的反馈，请问还有什么我可以帮您的吗？\n您可以尝试对我说：“**记录张爷爷的信息**”或“**查看markdown效果**”。';
      }

      const assistantMsgId = (Date.now() + 1).toString();
      
      let currentText = '';
      updateSessionMessages(currentSessionId, prev => [...prev, { id: assistantMsgId, role: 'assistant', content: '', toolInvocations }]);
      
      const chars = responseContent.split('');
      let index = 0;
      
      const typeNextChar = () => {
        if (controller.signal.aborted) return;
        
        if (index < chars.length) {
          currentText += chars[index];
          updateSessionMessages(currentSessionId, prev => 
            prev.map(p => p.id === assistantMsgId ? { ...p, content: currentText } : p)
          );
          index++;
          // 模拟真实打字机效果，字长不同间隔不同，范围在 10ms - 80ms 之间波动
          const nextDelay = Math.random() * 70 + 10;
          setTimeout(typeNextChar, nextDelay);
        } else {
          setIsLoading(false);
        }
      };
      
      typeNextChar();

    }, 800);
  }, [activeSessionId, updateSessionMessages]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const currentInput = input;
    setInput('');
    append({ role: 'user', content: currentInput });
  };

  const addSystemMessage = useCallback((content: string) => {
    updateSessionMessages(activeSessionId, prev => [...prev, {
      id: Date.now().toString(),
      role: 'system',
      content
    }]);
  }, [activeSessionId, updateSessionMessages]);

  return {
    sessions,
    activeSessionId,
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    addSystemMessage,
    createNewSession,
    switchSession,
    stop
  };
};
