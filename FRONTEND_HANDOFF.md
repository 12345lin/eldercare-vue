# 颐锦康养系统 - 前端开发交接文档

> 更新时间：2026-08-19
> 项目路径：`E:\DevProject\Java_Project\Web-Project\eldercare-vue`

---

## 📁 项目结构

```
eldercare-vue/
├── src/
│   ├── views/
│   │   ├── member/           # 会员端页面（9个）
│   │   │   ├── Index.vue     # 首页
│   │   │   ├── Chat.vue      # AI聊天
│   │   │   ├── Appointment.vue  # 预约
│   │   │   ├── Activities.vue    # 活动
│   │   │   ├── HealthRecord.vue  # 健康记录
│   │   │   ├── Points.vue    # 积分
│   │   │   ├── Assessment.vue    # 评测
│   │   │   ├── Message.vue   # 消息
│   │   │   ├── Profile.vue   # 个人中心
│   │   │   ├── Login.vue     # 登录
│   │   │   ├── Register.vue  # 注册
│   │   │   └── ResetPassword.vue  # 重置密码
│   │   ├── admin/            # 管理端页面（7个）
│   │   │   ├── AdminLayout.vue   # 布局
│   │   │   ├── AdminLogin.vue    # 管理端登录
│   │   │   ├── Dashboard.vue     # 首页统计
│   │   │   ├── Users.vue         # 用户管理
│   │   │   ├── Message.vue       # 消息管理
│   │   │   ├── Config.vue        # 系统配置
│   │   │   ├── Activity.vue      # 活动管理
│   │   │   ├── Assessment.vue    # 评测管理
│   │   │   └── Appointment.vue   # 预约管理
│   │   └── Landing.vue       # 欢迎页
│   ├── components/
│   │   └── ParticleText.vue  # 粒子文字组件
│   ├── api/
│   │   ├── member.js         # 会员端 API
│   │   └── admin.js          # 管理端 API
│   ├── utils/
│   │   └── request.js        # 请求拦截器
│   ├── stores/
│   │   └── user.js           # 用户状态管理
│   └── router/
│       └── index.js          # 路由配置
├── public/
│   └── images/               # 静态图片资源
│       ├── community_1.jpg ~ community_4.jpg
│       └── ...
└── package.json
```

---

## 🎨 设计规范

### 配色方案
```css
--primary-color: #b08d4f    /* 主色：暖金 */
--secondary-color: #c8a86b  /* 辅色：亮金 */
--bg-color: #f7f4ee         /* 背景：米白 */
--text-color: #2d2a26       /* 文字：深棕 */
```

### 按钮样式
- 主要操作按钮：金色渐变
- 次要操作按钮：浅色描边
- 危险操作：红色

---

## 🔧 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3 |
| 构建 | Vite |
| 路由 | Vue Router |
| 状态 | Pinia |
| UI（会员端） | Vant |
| UI（管理端） | Element Plus |
| 图标 | Element Plus Icons |
| 图表 | ECharts |
| 裁剪 | vue-cropper |
| HTTP | Axios |
| 移动端适配 | 原生 rem/vw |

---

## 📋 各页面说明

### 会员端

#### 1. Landing.vue（欢迎页）
- 功能：品牌展示、园区介绍
- 特色：粒子文字效果 "木木"
- 路径：`/`

#### 2. Login.vue（登录）
- 功能：账号密码登录
- 标签："账号：" / "密码："
- 底部：返回首页按钮
- 路径：`/login`

#### 3. Register.vue（注册）
- 功能：新用户注册
- 标签："姓名：" / "账号：" / "密码：" / "验证码："
- 路径：`/register`

#### 4. HomeLayout.vue（首页布局）
- 功能：底部导航栏
- 包含：首页、预约、活动、消息、我的
- 路径：包装组件

#### 5. Index.vue（首页）
- 功能：健康数据概览、快捷入口
- 数据：积分、健康记录数、活动数
- 路径：`/home`

#### 6. Chat.vue（AI聊天）
- 功能：与 AI 助手对话
- 特点：Markdown 渲染、发送锁定防抖
- 路径：`/home/chat`

#### 7. Appointment.vue（预约）
- 功能：选择套餐、时段、提交预约
- 状态：可用/已满/已关闭
- 路径：`/home/appointment`

#### 8. Activities.vue（活动）
- 功能：活动列表、报名、签到
- 操作：查看详情、报名/取消
- 路径：`/home/activities`

#### 9. HealthRecord.vue（健康记录）
- 功能：健康数据查看、趋势图
- 分页：按钮式"展示更多"
- 路径：`/home/health-record`

#### 10. Points.vue（积分）
- 功能：积分明细、消耗记录
- 路径：`/home/points`

#### 11. Assessment.vue（评测）
- 功能：问卷测试、结果查看
- 路径：`/home/assessment`

#### 12. Message.vue（消息）
- 功能：消息列表、未读红点、查看详情
- 状态：已读/未读
- 路径：`/home/message`

#### 13. Profile.vue（个人中心）
- 功能：头像上传（裁剪）、资料编辑、密码修改
- 密码：原密码模式 + 验证码模式
- 路径：`/home/profile`

### 管理端

#### 1. AdminLayout.vue（管理端布局）
- 功能：侧边栏导航、顶部栏
- 菜单：7个模块
- 路径：`/admin/*`

#### 2. AdminLogin.vue（管理端登录）
- 功能：管理员登录
- 特色：暖金风格、用户入口按钮
- 路径：`/admin/login`

#### 3. Dashboard.vue（首页统计）
- 功能：数据概览、ECharts 图表
- 数据：用户数、预约数、活动数等
- 路径：`/admin`

#### 4. Users.vue（用户管理）
- 功能：用户列表、搜索、新增/编辑/删除
- 编辑弹窗：头像、手机号、姓名、性别、会员等级、积分、角色、状态
- 头像：点击头像区选本地图片直接上传（OSS），不再手动填 URL
- 列宽：每列已调整，操作列自动撑满
- 路径：`/admin/users`

#### 5. Message.vue（消息管理）
- 功能：消息列表、发送消息、删除
- 筛选：按用户ID筛选
- 路径：`/admin/messages`

#### 6. Config.vue（系统配置）
- 功能：配置键值对管理
- 路径：`/admin/config`

#### 7. Activity.vue（活动管理）
- 功能：活动 CRUD、状态流转、报名名单
- 状态：草稿/进行中/已结束
- 路径：`/admin/activities`

#### 8. Assessment.vue（评测管理）
- 功能：问卷 CRUD、发布/删除、评测结果
- 路径：`/admin/assessments`

#### 9. Appointment.vue（预约管理）
- 功能：预约列表、套餐管理、时段管理
- 标签页：3个（预约/套餐/时段）
- 路径：`/admin/appointments`

---

## 🔄 公共组件

### ParticleText.vue
- 功能：粒子文字效果
- 参数：fontSize, text, color
- 使用：Landing.vue 欢迎页

---

## 📡 API 接口

### 会员端 API（member.js）
```
POST   /api/auth/login           登录
POST   /api/auth/register        注册
POST   /api/auth/send-code       发送验证码
POST   /api/auth/reset-password  重置密码
GET    /api/member/profile       获取个人资料
PUT    /api/member/profile       更新资料
PUT    /api/member/password      修改密码
GET    /api/member/stats         统计信息
POST   /api/member/chat          发送聊天消息
POST   /api/member/upload        上传图片
...
```

### 管理端 API（admin.js）
```
GET    /api/admin/dashboard      首页统计
GET    /api/admin/users          用户列表
POST   /api/admin/users          新增用户
PUT    /api/admin/users/:id      更新用户
DELETE /api/admin/users/:id      删除用户
POST   /api/admin/users/batch    批量删除
PUT    /api/admin/users/:id/status  启用/禁用

GET    /api/admin/messages       消息列表
POST   /api/admin/messages       发送消息
DELETE /api/admin/messages/:id   删除消息

GET    /api/admin/configs        配置列表
POST   /api/admin/configs        新增配置
PUT    /api/admin/configs/:id    更新配置
DELETE /api/admin/configs/:id    删除配置

GET    /api/admin/activities     活动列表
POST   /api/admin/activities     新增活动
PUT    /api/admin/activities/:id 更新活动
DELETE /api/admin/activities/:id 删除活动
PUT    /api/admin/activities/:id/status 更新状态

GET    /api/admin/assessments    问卷列表
POST   /api/admin/assessments    新增问卷
PUT    /api/admin/assessments/:id 更新问卷
DELETE /api/admin/assessments/:id 删除问卷
PUT    /api/admin/assessments/:id/publish 发布问卷

GET    /api/admin/appointments   预约列表
PUT    /api/admin/appointments/:id/status 更新状态

GET    /api/admin/packages       套餐列表
POST   /api/admin/packages       新增套餐
PUT    /api/admin/packages/:id   更新套餐
DELETE /api/admin/packages/:id   删除套餐

GET    /api/admin/slots          时段列表
POST   /api/admin/slots          新增时段
DELETE /api/admin/slots/:id      删除时段
```

---

## 🐛 已知问题和解决方案

### 1. 路由守卫警告
- 问题：`next()` 回调已废弃
- 解决：改为直接 `return` 值
- 状态：已修复

### 2. 表头对齐
- 问题：操作列内容未居中
- 解决：所有 `el-table-column` 添加 `align="center"`
- 状态：已全部修复

### 3. 列表排序
- 问题：列表未按 ID 排序
- 解决：Mapper XML 中 `ORDER BY id ASC`
- 状态：已全部修复

### 4. 页面空白
- 问题：点击管理端页面后列表空白
- 解决：添加 `onMounted(() => { load() })`
- 状态：已全部修复

### 5. 分页靠右
- 问题：分页条默认靠右
- 解决：`.pager { justify-content: flex-start }`
- 状态：已全部修复

---

## 🚀 启动方式

### 开发环境
```bash
# 1. 启动后端（IDEA 或命令行）
cd E:\DevProject\Java_Project\Web-Project\eldercare
.\mvnw spring-boot:run

# 2. 启动前端
cd E:\DevProject\Java_Project\Web-Project\eldercare-vue
npm run dev
```

### 生产构建
```bash
npm run build
# 输出目录：dist/
```

---

## 📝 开发规范

### 1. 新建模块步骤
1. Mapper + XML
2. DTO / VO
3. Service 层（接口+Impl）
4. Controller 层

### 2. Review 规范
- 只指出问题 + 给正确示例
- 不直接改文件
- 用户说"设计"时只给表格不给代码

### 3. 分页规范
- 后端：PageHelper + PageInfo
- 前端：`pageNum` + `pageSize` 参数
- Mapper 不接收分页参数

### 4. 异常规范
- Service 层抛 `BusinessException`
- Controller 层统一处理
- 错误码：400/403/404/500

---

## 🔑 关键配置

### application.yaml
```yaml
spring:
  ai:
    openai:
      api-key: sk-qJ1cVyTkwWwQzmGNyT805oYeaUwZXDHbqzyLuXSYi2Uw5u7o
      base-url: https://api.agnes.ai/v1

aliyun:
  oss:
    endpoint: oss-cn-beijing.aliyuncs.com
    bucket-name: wmmya
```

### router/index.js
```js
// 路由守卫示例
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  if (to.meta.requiresAuth && !userStore.accessToken) {
    return '/login'
  }
  if (to.meta.requiresAdmin && !userStore.isAdmin) {
    return '/login'
  }
  next()
})
```

---

## 📞 联系方式

- 项目负责人：宝宝
- 开发时间：2026-08
- 最后更新：2026-08-19

---

**祝开发顺利！** 🐴💪
