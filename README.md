# 中职《图形图像处理》课程调查问卷

一个基于 React + Vite + Supabase 的匿名在线问卷项目，包含教师卷和学生卷两个独立入口。前端可部署到 GitHub Pages，答卷保存到 Supabase PostgreSQL 数据库。

## 功能

- 教师问卷、学生问卷两个入口，适配电脑和手机。
- 按原始 Word 问卷的章节、题干和选项组织内容。
- 单选、多选、开放文本题；必答校验；填写进度提示。
- 提交前知情确认；成功提交提示。
- Supabase Row Level Security：匿名用户仅能 INSERT，不能读取、修改或删除其他答卷。
- 管理员可导出独立的教师卷、学生卷 Excel（`.xlsx`）和 CSV 文件。
- GitHub Actions 自动构建并部署到 GitHub Pages。

## 问卷内容核对说明

- 教师卷：按上传的《教师卷（前）.docx》整理，包含 20 个题目。第 20 题为开放式回答，设置为选填。
- 学生卷：按上传的《学生卷（前）.docx》整理。该 Word 文件未显示题号，当前文本中可识别出 19 个独立题干；网页按原章节和顺序展示，不擅自补造缺失题目或编号。
- 学生卷最后一道多选题严格保留 A—G 七个选项。G 为“课堂实践时间不足，练习机会较少”，没有增加 H“其他”。
- 除教师卷开放题外，选择题均设置为必答；多选题至少选择一项。这是网页填写校验设置，不改变原问卷题干和选项。

## 技术结构

```text
src/
  App.jsx                 页面与问卷交互
  data/surveys.js         两份问卷的题目与选项
  lib/supabase.js         数据库连接
  styles.css              页面样式
supabase/schema.sql       数据库表与匿名写入权限
scripts/export-responses.mjs  管理员 Excel/CSV 导出脚本
.github/workflows/deploy.yml  GitHub Pages 自动部署
```

## 一、创建 Supabase 数据库

1. 打开 [Supabase](https://supabase.com/) 并注册/登录。
2. 新建一个 Project。建议选择与你的主要受访者相对接近、且符合学校数据管理要求的区域；项目数据库区域创建后通常不能直接更换。
3. 进入项目的 **SQL Editor**，新建查询。
4. 将本项目 `supabase/schema.sql` 的全部内容复制进去，点击 **Run**。
5. 在项目设置的 API 页面找到 Project URL 和 anon/publishable key。不同版本控制台的菜单名称可能略有差异。

数据库表名为 `survey_submissions`。普通匿名访问角色只获得 INSERT 权限，不具有 SELECT、UPDATE、DELETE 权限；单份答卷 JSON 大小限制为 30 KB。请勿为 `anon` 增加读取策略。公开匿名写入仍可能受到垃圾提交攻击；若问卷链接在大范围公开传播，建议后续增加 Cloudflare Turnstile 等人机验证或服务端限流。

## 二、本地运行与测试

需要先安装 Node.js 20 LTS 或更新的兼容版本。

```bash
npm install
```

复制 `.env.example` 并命名为 `.env.local`，填写 Supabase 项目地址和公开 anon/publishable key：

```env
VITE_SUPABASE_URL=https://你的项目ID.supabase.co
VITE_SUPABASE_ANON_KEY=你的anon或publishable_key
```

启动本地开发服务器：

```bash
npm run dev
```

按终端提示打开本地地址。分别提交一份测试教师卷和学生卷，再进入 Supabase 的 **Table Editor → survey_submissions** 检查是否收到答卷。测试数据可在正式发放前由管理员清理。

## 三、发布到 GitHub Pages

### 1. 创建公开仓库

1. 登录 [GitHub](https://github.com/)。
2. 点击右上角 `+` → **New repository**。
3. Repository name 可填写 `graphics-image-survey`。
4. 选择 **Public**。不要勾选自动生成 README（项目文件中已经包含 README）。
5. 点击 **Create repository**。

### 2. 上传项目文件

推荐使用 GitHub Desktop：

1. 安装并打开 [GitHub Desktop](https://desktop.github.com/)。
2. 选择 **File → Add local repository**，定位到本项目文件夹 `graphics-image-survey`。如果提示不是 Git 仓库，按提示创建本地仓库。
3. 在左下角填写提交说明，例如 `Initial questionnaire website`，点击 **Commit to main**。
4. 点击 **Publish repository**，选择刚才创建的同名仓库，并确认仓库为 Public。

也可以使用 Git 命令行：

```bash
git init
git add .
git commit -m "Initial questionnaire website"
git branch -M main
git remote add origin https://github.com/你的GitHub用户名/graphics-image-survey.git
git push -u origin main
```

### 3. 设置 GitHub Actions 密钥

在 GitHub 仓库页面：

1. 进入 **Settings → Secrets and variables → Actions**。
2. 点击 **New repository secret**，分别添加：
   - `VITE_SUPABASE_URL`：Supabase Project URL。
   - `VITE_SUPABASE_ANON_KEY`：Supabase anon/publishable key。
3. 这两个前端配置值会进入网页构建产物，因此它们不是管理员密钥。数据库安全必须依靠上面的 RLS 权限策略。

### 4. 开启 Pages 部署

1. 进入仓库 **Settings → Pages**。
2. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。
3. 进入 **Actions** 页面，等待 `Deploy questionnaire to GitHub Pages` 工作流运行成功。
4. 成功后，网址通常为：

   `https://你的GitHub用户名.github.io/graphics-image-survey/`

以后每次把更新后的代码 push 到 `main` 分支，GitHub Actions 都会自动重新部署。

> 这是 GitHub Pages 的项目站点地址。只有当仓库名恰好为 `你的用户名.github.io` 时，才会使用用户主页根地址。

## 四、导出答卷（仅管理员）

不要把 Supabase `service_role` / secret key 放到网页环境变量中，也不要写入任何 `VITE_` 变量。该密钥拥有高权限，只能保存在管理员自己的本地环境中。

1. 在本地项目根目录创建 `.env.local`，补充：

```env
SUPABASE_URL=https://你的项目ID.supabase.co
SUPABASE_SERVICE_ROLE_KEY=你的service_role_secret_key
```

2. 安装依赖（如果尚未执行）：

```bash
npm install
```

3. 运行导出：

```bash
npm run export
```

4. 项目会在 `exports/` 文件夹中生成教师卷和学生卷各自的 `.xlsx` 与 `.csv` 文件。`exports/` 已加入 `.gitignore`，不会被 Git 正常提交。导出后仍应妥善保管文件，不要上传到公开仓库或公开网盘。

也可以在 Supabase Dashboard 的 Table Editor 中由有权限的项目管理员导出数据。不要向问卷填写者开放 Dashboard 或数据库管理权限。

## 五、上线前检查清单

- [ ] 在 Supabase SQL Editor 执行 `supabase/schema.sql`。
- [ ] 在本地完成教师卷、学生卷各一次测试提交。
- [ ] 确认 Supabase 表中收到答卷。
- [ ] 确认匿名角色不能读取 `survey_submissions` 表。
- [ ] 在 GitHub Actions Secrets 配置 URL 和 anon/publishable key。
- [ ] GitHub Pages 使用 GitHub Actions 部署，工作流成功。
- [ ] 使用手机和电脑分别打开公开网址测试。
- [ ] 删除或标记测试答卷，正式发放前确认数据集干净。
- [ ] 正式发放前完成学校要求的研究审批、知情同意和未成年学生参与授权程序。

## 隐私与研究伦理提示

本项目的问卷表单不设置姓名、手机号、邮箱等身份字段；公开填写者不能读取其他答卷。但“匿名问卷”不等于平台完全不产生技术日志：GitHub、Supabase 或其基础设施可能按各自政策处理访问日志、网络和安全元数据。发布者应阅读服务商的数据处理条款，并在研究说明中如实告知参与者。

中职学生可能未满 18 周岁。正式面向学生公开发放前，应遵循学校及所在机构的研究伦理要求，取得必要的学校、监护人或其他适当授权，并确保参与自愿、可以不提交而退出。请勿把问卷链接用于未经批准的未成年人数据收集。

## 许可建议

若希望他人复用代码，可选择 MIT License；但问卷文字、研究工具和参与者答卷数据不应因此被视为可任意复用或公开。发布者应确认自己有权公开问卷文本。当前项目未自动附加开放许可，确认权利后再添加 LICENSE 文件。

## 重要说明

GitHub Pages 和 Supabase 提供公开网页及云数据库能力，但不能保证所有国家和地区的网络都能稳定访问。若主要受访者位于中国大陆，正式发放前请从目标学校网络和手机网络进行实测，并确认数据存储区域、跨境传输和学校规定符合要求。
