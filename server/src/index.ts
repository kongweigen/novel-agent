/**
 * Agent 服务端入口
 */
import express from 'express';
import cors from 'cors';
import { agentRouter } from './routes/agent.js';
import { configRouter } from './routes/config.js';
import { chatRouter } from './routes/chat.js';
import { claudeChatRouter } from './routes/claude-chat.js';
import { dramaRouter } from './routes/drama.js';
import { initMigrations } from './db/migrations.js';

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// SSE 响应头
app.use((req, res, next) => {
  if (req.path.startsWith('/api/workflow/execute') ||
      req.path.startsWith('/api/agent/chat') ||
      req.path.startsWith('/api/claude/chat')) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
  }
  next();
});

// 路由
app.use('/api/agents', agentRouter);
app.use('/api/config', configRouter);
app.use('/api/agent', chatRouter);
app.use('/api/claude', claudeChatRouter);
app.use('/api/dramas', dramaRouter);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// 初始化数据库
initMigrations();

app.listen(PORT, () => {
  console.log(`🤖 Agent Server running on http://localhost:${PORT}`);
});

export default app;
