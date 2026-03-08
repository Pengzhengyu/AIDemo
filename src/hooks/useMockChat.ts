import { useState, useCallback, useRef, useEffect } from 'react';
import type { Message, Session } from '../types/schema';

const STORAGE_KEY = 'ai_community_sessions';

const createDefaultSession = (): Session => ({
  id: 'session_' + Date.now(),
  title: '新会话',
  messages: [],
  updatedAt: Date.now()
});

export const useMockChat = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const isInitialized = useRef(false);
  
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (isInitialized.current) return;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.length > 0) {
          setSessions(parsed);
          setActiveSessionId(parsed[0].id);
          isInitialized.current = true;
          return;
        }
      } catch (e) {
        console.error('Failed to parse local sessions', e);
      }
    }
    const initSession = createDefaultSession();
    setSessions([initSession]);
    setActiveSessionId(initSession.id);
    isInitialized.current = true;
  }, []);

  useEffect(() => {
    if (isInitialized.current && sessions.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    }
  }, [sessions]);

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
  const messages = activeSession?.messages || [];

  const updateSessionMessages = useCallback((sessionId: string, newMessages: Message[] | ((prev: Message[]) => Message[])) => {
    setSessions(prev => prev.map(s => {
      if (s.id === sessionId) {
        const updatedMsgs = typeof newMessages === 'function' ? newMessages(s.messages) : newMessages;
        const isInitialName = s.title === '默认会话' || s.title === '新会话';
        return {
          ...s,
          messages: updatedMsgs,
          updatedAt: Date.now(),
          title: isInitialName && updatedMsgs.length > 0 && updatedMsgs[0].role === 'user' 
            ? updatedMsgs[0].content.slice(0, 10).trim() + (updatedMsgs[0].content.length > 10 ? '...' : '')
            : s.title
        };
      }
      return s;
    }).sort((a, b) => b.updatedAt - a.updatedAt));
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setInput(e.target.value);
  };

  const createNewSession = useCallback(() => {
    const newSession = createDefaultSession();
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

  const deleteSession = useCallback((id: string) => {
    setSessions(prev => {
      const filtered = prev.filter(s => s.id !== id);
      if (filtered.length === 0) {
        const newDef = createDefaultSession();
        setActiveSessionId(newDef.id);
        return [newDef];
      }
      if (id === activeSessionId) {
        setActiveSessionId(filtered[0].id);
      }
      return filtered;
    });
  }, [activeSessionId]);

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

    setTimeout(() => {
      if (controller.signal.aborted) return;

      let responseContent = '';
      let toolInvocations: Message['toolInvocations'] = undefined;

      const userContent = msg.content.toLowerCase();
      
      // 匹配场景逻辑
      if (userContent.includes('天气') || userContent.includes('下雨') || userContent.includes('气温')) {
        responseContent = '好的，马上为您调出最新天气状况：';
        toolInvocations = [{
          state: 'call',
          toolCallId: 'call_' + Date.now(),
          toolName: 'showWeather',
          args: { location: '朝阳区', temp: '26', condition: '多云转晴', aqi: 45 }
        }];
      } else if (userContent.includes('报修') || userContent.includes('水管') || userContent.includes('灯')) {
        responseContent = '已查收您的报修请求，以下是自动派发的跟进工单：';
        toolInvocations = [{
          state: 'call',
          toolCallId: 'call_' + Date.now(),
          toolName: 'showMaintenance',
          args: { ticketId: 'SRV-' + Math.floor(1000 + Math.random() * 9000), status: 'dispatched', desc: msg.content }
        }];
      } else if (userContent.includes('张爷爷')) {
        responseContent = '好的，我这就为您调出张爷爷的信息录入表单：';
        toolInvocations = [{
          state: 'call',
          toolCallId: 'call_' + Date.now(),
          toolName: 'showResidentForm',
          args: { name: '张爷爷', age: 75, request: '需要定期上门测量血压' }
        }];
      } else if (userContent.includes('效果') || userContent.includes('markdown') || userContent.includes('表格')) {
        responseContent = `好的，这是为您展示的 Markdown 渲染效果：\n\n### 1. 结构与排版\n支持**粗体**、*斜体*，还可以引入特殊的行内高亮 \`highlight\`：\n\n> 这是一段引用块，日常用于展示社区通知或强调性的文字说明。\n\n### 2. 代码高亮支持\n下面是一段典型的多行代码块渲染（带有语法高亮）：\n\`\`\`typescript\ninterface CommunityTask {\n  title: string;\n  status: 'pending' | 'resolved';\n}\n\nconst resolveTask = (task: CommunityTask) => {\n  console.log(\`✅ 任务已处理：\${task.title}\`);\n};\n\`\`\`\n\n### 3. 数据表格\n复杂的排查数据也能清晰呈现：\n\n| 姓名   | 房号   | 诉求类型   | 状态     |\n| :----- | :----- | :--------- | :------- |\n| 张建国 | 3- 402 | 独居看望   | **待办** |\n| 李芬   | 5- 101 | 报修暖气   | 解决     |\n| 王五   | 1- 602 | 补办出入证 | 解决     |\n\n希望这些格式能帮助您更好地展示信息！`;
      } else {
        responseContent = '收到！我是您的智能网格员助手。您可以对我说：\n\n- "**记录张爷爷的信息**" (表单卡片)\n- "**查一下今天朝阳区天气**" (天气卡片)\n- "**帮我报修一下3号楼的灯**" (工单卡片)\n- "**查看markdown排版效果**" (富文本效果)';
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
          const nextDelay = Math.random() * 60 + 10;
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
    deleteSession,
    stop
  };
};
