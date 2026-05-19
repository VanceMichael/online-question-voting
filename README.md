# 在线投票系统

一个轻量级的在线投票/问卷系统，适用于团队内部使用。

## 功能特性

- ✅ **创建投票**：支持标题、描述、2-10 个选项、可选截止时间
- ✅ **短链接分享**：每个投票生成唯一短链接
- ✅ **防重复投票**：同一用户对同一投票只能投一次
- ✅ **投票过期**：支持设置截止时间，过期自动关闭
- ✅ **结果实时展示**：柱状图 + 百分比 + 总票数
- ✅ **防从众设计**：未投票用户无法查看结果
- ✅ **管理后台**：创建者可关闭、删除投票，导出 CSV 结果
- ✅ **JWT 认证**：邮箱 + 密码注册登录

## 技术栈

### 后端
- Python 3.11
- FastAPI
- SQLAlchemy (Async)
- PostgreSQL
- Pydantic v2
- python-jose (JWT)
- passlib (密码加密)

### 前端
- React 18
- TypeScript
- Tailwind CSS
- React Router
- Recharts (图表)
- Axios (HTTP)
- Vite (构建工具)

## 项目结构

```
.
├── backend/
│   ├── app/
│   │   ├── models/          # 数据库模型
│   │   ├── schemas/         # Pydantic 数据结构
│   │   ├── services/        # 业务逻辑层
│   │   ├── routers/         # API 路由
│   │   ├── config.py        # 配置
│   │   ├── database.py      # 数据库连接
│   │   ├── dependencies.py  # 依赖注入
│   │   └── main.py          # 应用入口
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/           # 页面组件
│   │   ├── components/      # 可复用组件
│   │   ├── hooks/           # 自定义 Hooks
│   │   ├── api/             # API 调用
│   │   ├── contexts/        # React Context
│   │   └── types.ts         # TypeScript 类型定义
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```

## 快速开始

### 方式一：Docker 部署（推荐）

```bash
# 1. 克隆项目
cd online-question-voting

# 2. 启动所有服务
docker-compose up -d --build

# 3. 访问应用
# 前端: http://localhost:3001
# 后端 API: http://localhost:8001
# API 文档: http://localhost:8001/docs
# 注意：如端口被占用，可修改 docker-compose.yml 中的端口映射

# 4. 停止服务
docker-compose down
```

### 方式二：本地开发

#### 前置要求
- Python 3.11+
- Node.js 18+
- PostgreSQL 15+

#### 后端启动

```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cp .env.example .env
# 编辑 .env，修改数据库连接信息

# 启动服务
uvicorn app.main:app --reload --port 8000
```

#### 前端启动

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000 即可使用。

## API 文档

启动后端服务后，访问以下地址查看交互式 API 文档：

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### 主要 API 接口

#### 认证
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

#### 投票
- `POST /api/polls` - 创建投票
- `GET /api/polls/mine` - 获取我的投票列表
- `GET /api/polls/{short_code}` - 获取投票详情
- `GET /api/polls/{short_code}/results` - 获取投票结果
- `POST /api/polls/{short_code}/vote` - 提交投票
- `POST /api/polls/{short_code}/close` - 关闭投票
- `DELETE /api/polls/{short_code}` - 删除投票
- `GET /api/polls/{short_code}/export` - 导出结果为 CSV

## 使用说明

1. **注册账号**：使用邮箱和密码注册
2. **创建投票**：登录后点击"创建投票"，填写标题、描述、选项，可选截止时间
3. **分享投票**：复制投票链接分享给团队成员
4. **参与投票**：打开链接，选择选项后提交
5. **查看结果**：投票后或作为创建者可以查看实时结果
6. **管理投票**：在"我的投票"页面可以关闭、删除、导出投票

## 注意事项

- 生产环境部署时，请务必修改 `SECRET_KEY` 为强随机字符串
- 建议配置 HTTPS 保障数据传输安全
- 数据库数据存储在 Docker volume 中，删除 volume 会丢失所有数据

## License

MIT
