# 团队在线投票系统

轻量的团队内部投票/问卷系统，支持创建投票、参与投票、查看实时结果（柱状图 + 百分比）、提前关闭、删除、CSV 导出。
为防从众，**未投票者看不到结果**。

## 技术栈

- **后端**：Python 3.12 + FastAPI + SQLAlchemy (async) + PostgreSQL
- **前端**：React 18 + TypeScript + Tailwind CSS + Vite
- **部署**：Docker Compose（postgresql + backend + nginx 托管的前端）

## 项目结构

```
backend/
  app/
    config.py          # 配置
    database.py        # 数据库引擎 & 会话
    models.py          # SQLAlchemy ORM（User / Poll / Option / Vote）
    schemas.py         # Pydantic 请求/响应模型
    auth.py            # JWT 鉴权
    main.py            # FastAPI 入口
    routers/           # 路由层（仅处理 HTTP）
    services/          # 业务逻辑层（不直接写 SQL）
  requirements.txt
  Dockerfile

frontend/
  src/
    api/               # HTTP 封装
    hooks/useAuth.tsx  # 登录态
    pages/             # 页面
    App.tsx
  Dockerfile
  nginx.conf
```

后端严格遵循 **routers / services / models / schemas** 四层分层，router 不写任何数据库操作。

## 功能特性

1. **创建投票**：标题、描述、2~10 个选项、可选截止时间（留空=永不过期），生成短链接分享
2. **参与投票**：同一用户同一投票只能投一次（唯一索引 `uq_user_poll` + 409 Conflict），过期后按钮置灰并显示"已结束"
3. **查看结果**：仅创建者和已投票者可查看，含柱状图、百分比、总票数；未投票者看不到结果
4. **管理后台**：提前关闭、删除、CSV 导出
5. **用户系统**：邮箱 + 密码注册登录，JWT 鉴权

## 本地开发

### 1. 启动 Postgres

```bash
docker run -d --name voting-pg \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=voting \
  -p 5432:5432 \
  postgres:16-alpine
```

### 2. 启动后端

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

首次启动会自动建表。

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
```

访问 http://localhost:5173

## Docker 部署

```bash
docker compose up -d --build
```

- 前端：http://localhost:8080
- 后端 API 文档：http://localhost:8000/docs
- 数据库：localhost:5432（凭证 `postgres / postgres`）

首次启动后数据库会自动建表。如需重建数据卷：
```bash
docker compose down -v
```

## API 概览

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/login` | 登录，返回 JWT |
| GET  | `/api/auth/me` | 当前用户 |
| POST | `/api/polls` | 创建投票（需登录） |
| GET  | `/api/polls/mine` | 我的投票列表 |
| GET  | `/api/polls/{short_id}` | 投票详情（含选项） |
| POST | `/api/polls/{short_id}/close` | 提前关闭 |
| DELETE | `/api/polls/{short_id}` | 删除 |
| GET  | `/api/polls/{short_id}/results` | 结果（仅创建者/已投票者） |
| GET  | `/api/polls/{short_id}/export` | CSV 导出（仅创建者） |
| POST | `/api/votes/{short_id}` | 投票 |
| GET  | `/api/votes/me/{short_id}` | 查看当前用户是否已投 |
| GET  | `/api/public/poll/{short_id}` | 公开投票信息（无需登录） |

## 生产部署建议

1. 修改 `backend/app/config.py` 中的 `SECRET_KEY` 为一个长随机字符串
2. 配置 HTTPS（建议在 nginx 前加 Traefik / Caddy）
3. 数据库密码请使用环境变量注入，不要硬编码
