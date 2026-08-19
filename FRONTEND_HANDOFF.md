# ◆ 颐锦康养 · 前端交接文档

> 项目路径：`E:\DevProject\Java_Project\Web-Project\eldercare-vue`
> 后端对应：`E:\DevProject\Java_Project\Web-Project\eldercare`（Spring Boot，端口 8080）
> 更新日期：2026-08-19
> 开发者：小码 + 宝宝（宝宝主导，小码指导/提供实现）

> 说明：本会话可能被压缩，接手时**先读本文件**即可完整接上进度。

---

## 一、项目定位

一套 Vue3 前端，同时承载「会员端（手机+PC响应式）」和「管理端（PC）」两块 UI。
- **会员端**：Vant 4（移动端组件），已实现 **响应式**（手机全屏 / PC 居中卡片）
- **管理端**：Element Plus（PC 组件），**尚未开发**（当前是占位页）

**技术栈**：Vue3 + Vite + Vue Router + Pinia + Axios + Vant + ECharts（已装好，无 TS）

---

## 二、启动命令

```bash
cd /e/DevProject/Java_Project/Web-Project/eldercare-vue
npm run dev          # 启动开发服务器 → http://localhost:5173
npm run build        # 构建验证
```
- 前端端口 **5173**（vite.config.js 已配置 proxy 到后端 8080，`/api` 前缀自动转发）
- 后端需在 IDEA 启动 8080（宝宝操作），前端才能调接口
- **测试账号**：手机号 `13812345679`，密码 `NewPass@123456`（角色 ADMIN）

---

## 三、目录结构

```
eldercare-vue/src/
├── main.js               # 入口，注册 Vant/Pinia/Router + 全局暖金主题
├── App.vue               # 根组件（仅 <router-view/>）
├── router/index.js       # 路由 + 守卫（需登录/admin判断）
├── stores/
│   ├── index.js          # Pinia 实例
│   └── user.js           # 用户态：token/userInfo 存取（localStorage）
├── utils/
│   └── request.js        # axios 封装：自动带token、拦截401/403、加载提示
├── api/
│   └── member.js         # 会员端全部接口封装（函数式）
├── views/
│   ├── Landing.vue       # ★官网落地页（养老院首页，全站门面）
│   ├── member/           # 会员端页面
│   │   ├── Login.vue         # 登录（暖金卡片风格）
│   │   ├── Register.vue      # 注册（含验证码）
│   │   ├── ResetPassword.vue # 找回密码
│   │   ├── HomeLayout.vue    # ★响应式容器（手机全屏/PC居中卡片）
│   │   ├── Index.vue         # 登录后首页（宫格+底部Tab）
│   │   ├── HealthRecord.vue  # 健康记录（含ECharts趋势图）
│   │   ├── Points.vue        # 积分
│   │   ├── Assessment.vue    # 健康评测
│   │   ├── Chat.vue          # AI对话
│   │   ├── Appointment.vue   # 体检预约
│   │   ├── Activities.vue    # 社区活动
│   │   ├── Message.vue       # 站内消息
│   │   └── Profile.vue       # 个人中心
│   └── admin/            # 管理端（★全部占位，待开发）
│       ├── AdminLogin.vue / AdminLayout.vue
│       ├── Dashboard.vue / Users.vue / Message.vue / Config.vue
│       ├── Activity.vue / Assessment.vue / Appointment.vue
```

---

## 四、会员端路由

| 路径 | 组件 | 说明 |
|------|------|------|
| `/` | Landing.vue | 官网落地页（品牌/服务/园区/页脚）|
| `/login` `/register` `/reset` | Login/Register/Reset | 认证 |
| `/home` (子路由) | HomeLayout 布局 | 需登录 |
| `/home/index` | Index.vue | 首页宫格 |
| `/home/health` | HealthRecord | 健康记录 |
| `/home/points` | Points | 积分 |
| `/home/assess` | Assessment | 评测 |
| `/home/chat` | Chat | AI对话 |
| `/home/appoint` | Appointment | 预约 |
| `/home/activities` | Activities | 活动 |
| `/home/messages` | Message | 消息 |
| `/home/profile` | Profile | 个人中心 |
| `/admin/*` | admin 占位页 | 待开发 |

---

## 五、设计规范（全站统一暖金高端风）

- **主色**：暖金 `#b08d4f` / `#c8a86b`，深棕 `#2d2a26`/`#4a443c`，米白底 `#f7f4ee`
- **风格关键词**：温馨、养老、高端、**去AI味**（拒绝蓝紫渐变）
- 落地页/登录/注册/首页均用同一套配色 + 圆角卡片 + 柔和阴影
- `main.js` 里给 Vant 全局设置主题变量（导航栏深棕、主色暖金）

---

## 六、会员端接口一览（api/member.js 已封装）

| 模块 | 关键接口 |
|------|---------|
| 认证 | login/register/refresh/logout/send-code/reset-password |
| 健康记录 | add/list/detail/delete/trend |
| 积分 | getPoints/pointsRecords |
| 评测 | listAssessments/getAssessment/submit/results |
| AI对话 | createSession/listSessions/delete/getMessages/send |
| 预约 | packages/slots(时段)/book/my/cancel |
| 活动 | list/detail/register/my/check-in |
| 消息 | list/unread-count/read/read-all |
| 个人中心 | getProfile/update/changePassword/stats |

---

## 七、当前进度

### ✅ 已完成
1. 全站暖金高端 UI（落地页/登录/注册/重置/首页统一）
2. 会员端响应式布局（手机全屏 / PC 居中卡片）
3. 底部导航吸底修复
4. 会员端 9 个页面代码（登录/注册/首页/健康/积分/评测/AI/预约/活动/消息/个人中心）—— 均已写好并接入 api/member.js
5. 编译通过（`npm run build` 成功），dev 服务器正常

### ⏭️ 待做
1. **图片素材替换**：落地页 + 首页有「待替换实拍」占位色块，等宝宝提供养老院实拍（Hero/园区全景/居室/花园/活动中心）
2. **管理端开发**（Element Plus）：Dashboard/用户/消息/配置/活动/评测/预约 —— 后端接口已全部就绪（/api/admin/**）
3. **会员端打磨**：表单校验细节、空态、loading、真实数据联调
4. **AI对话流式**（可选）：当前 Chat 是普通 POST 返回，未做 SSE 打字机效果

### 🐛 已知注意点
- 认证：`/api/auth/*` 无需登录；其它 `/api/**` 需带 token
- 权限：`/api/admin/**` 后端已强制 ADMIN，MEMBER 访问返回 403
- token 自动刷新：request.js 只做了登出跳转，**未实现 refreshToken 自动续期**（后端已支持 /auth/refresh）

---

## 八、后端接口（供管理端开发参考）

后端 Controller（`eldercare/src/main/java/.../admin/controller/`）：
- DashboardController → GET /api/admin/dashboard
- UserAdminController → /api/admin/users (CRUD+status+batch)
- MessageAdminController → /api/admin/messages (list/send/delete)
- ConfigAdminController → /api/admin/configs (CRUD)
- ActivityAdminController → /api/admin/activities (CRUD+status+registrations)
- AssessmentAdminController → /api/admin/assessments (CRUD+publish+results)
- AppointmentAdminController → /api/admin/appointments (list+status+packages+slots)

返回统一格式：`{ code, message, data }`，分页 data 为 `{ total, list, pageNum, pageSize, pages }`。

---

## 九、下一步建议（接手顺序）

1. 先替换图片素材（问宝宝要图）
2. 开发管理端 7 个页面（Element Plus，接口已全就绪）
3. 会员端真实数据联调 + 打磨细节
4. （可选）补充 token 自动刷新
