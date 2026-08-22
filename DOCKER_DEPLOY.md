# eldercare 项目 Docker 部署指南

## 📋 部署前准备

### 1. 后端打包
```bash
cd E:\DevProject\Java_Project\Web-Project\eldercare
.\mvnw package -DskipTests
```

### 2. 前端打包
```bash
cd E:\DevProject\Java_Project\Web-Project\eldercare-vue
npm run build
```

### 3. 配置环境变量
```bash
cd E:\DevProject\Java_Project\Web-Project\eldercare-vue
copy .env.example .env
# 编辑 .env 文件，填入实际值
```

## 🚀 一键启动

```bash
# 进入项目目录
cd E:\DevProject\Java_Project\Web-Project\eldercare-vue

# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down

# 停止并删除数据卷（谨慎使用）
docker-compose down -v
```

## 📊 服务端口

| 服务 | 端口 | 访问地址 |
|-----|------|---------|
| 前端（Nginx） | 80 | http://localhost |
| 后端（Spring Boot） | 8080 | http://localhost:8080 |
| MySQL | 3306 | 仅容器内访问 |
| Redis | 6379 | 仅容器内访问 |

## 🔧 常用命令

```bash
# 查看容器状态
docker-compose ps

# 查看后端日志
docker-compose logs backend

# 查看前端日志
docker-compose logs frontend

# 重启某个服务
docker-compose restart backend

# 进入容器内部
docker exec -it eldercare-backend sh
docker exec -it eldercare-redis redis-cli

# 重新构建镜像
docker-compose build

# 更新镜像并重启
docker-compose up -d --build
```

## ⚠️ 注意事项

1. **首次启动**需要下载镜像，可能需要几分钟
2. **数据库初始化**：确保 `init.sql` 文件存在，用于创建数据库和表
3. **OSS 配置**：必须配置阿里云 OSS 密钥才能正常使用头像上传功能
4. **内存占用**：MySQL + Redis + Java 大约需要 1-2GB 内存

## 📝 数据库初始化

创建 `init.sql` 文件（如果还没有）：

```sql
CREATE DATABASE IF NOT EXISTS eldercare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE eldercare;

-- 在这里添加你的建表 SQL
-- 或者导入已有的 SQL 文件
```

## 🔍 故障排查

### 后端启动失败
```bash
# 查看详细日志
docker-compose logs backend --tail=100

# 检查数据库连接
docker exec -it eldercare-backend sh -c "curl -s http://localhost:8080/actuator/health"
```

### 前端无法访问后端
```bash
# 检查后端是否运行
docker-compose ps

# 测试后端 API
curl http://localhost:8080/api/auth/login -X POST -H "Content-Type: application/json" -d '{"phone":"13812345679","password":"NewPass@123456"}'
```

### 数据库连接失败
```bash
# 检查 MySQL 是否启动
docker exec eldercare-mysql mysql -uroot -p123456 -e "SHOW DATABASES;"

# 检查网络连通性
docker exec eldercare-backend ping mysql
```
