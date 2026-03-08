import { z } from 'zod';

export const ResidentFormSchema = z.object({
  name: z.string().describe('居民姓名'),
  age: z.number().optional().describe('年龄'),
  phone: z.string().optional().describe('联系电话'),
  address: z.string().optional().describe('居住地址'),
  request: z.string().describe('服务诉求'),
});

export type ResidentFormData = z.infer<typeof ResidentFormSchema>;

export interface ToolInvocation {
  state: 'call' | 'result';
  toolCallId: string;
  toolName: string;
  args: any;
  result?: any;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'data';
  content: string;
  toolInvocations?: ToolInvocation[];
}

export interface Session {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}
