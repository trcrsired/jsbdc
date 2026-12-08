# 极速背单词 · Web / PWA

基于 2013 年 Windows Phone 版《极速背单词 免费版》逆向重写的移动端 Web 应用。

**在线使用：<https://jsbdc.pages.dev/>**

保留原版的词库、艾宾浩斯记忆曲线、学习队列和成绩体系，界面按现代手机重新设计，并适配离线 PWA。学习记录只保存在本机浏览器，不会上传。

## 功能

- **20 本词书**：中考、高考、四级、六级、考研、TOEFL、IELTS、GRE、新概念英语 1–4、多邻国 CEFR A1–C2、日语五十音、新标日全部词汇、JLPT N5–N1
- **30,472 个词条**：英语音标/释义/同义词/词组/例句；日语假名/释义/相关词/例句
- **原版记忆曲线**：0/3/7 分钟、3/9/22 小时、2/3/5/7 天，记忆等级 0–9
- **新词学习**：连续答对 3 次后进入词书，之后按记忆曲线复习
- **词书测验**：随机抽测 50 词，全部通过才算完成词书；答错词回退到等级 8，也可以用来估算词汇量
- **学习成绩**：今日得分、当前成绩、完成度、历史成绩
- **学习成果**：待复习 / 学会 / 在学
- **学习设置**：顺序 / 乱序、自动发音、显示内容开关
- **发音**：浏览器 WebTTS（离线可用）或有道在线发音；日语自动使用 ja-JP 浏览器语音
- **例句与同义词朗读**：使用浏览器 Web Speech API，按语言自动选择 en-US / ja-JP
- **界面语言**：中文 / English，默认跟随浏览器
- **学习者语言**：默认简体中文
- **外观**：浅色 / 深色 / 跟随系统
- **个人资料**：导出 / 导入完整学习进度（JSON）
- **PWA**：可安装、离线可用、全量词库预缓存、新版本提示更新
- **移动端适配**：安全区、`dvh`、底部操作栏，无整屏启动画面

## 词书测验规则

- 从当前词书随机抽取 **50 个单词**；词书不足 50 词时抽取全部。
- 抽取范围包含已经达到最高记忆等级的单词。
- 每个单词都要通过；**只要有一个单词没有通过，这本词书就不算完成**。
- 未通过的单词记忆等级会降到 **8**，并立即进入待复习队列，继续学习后再参加测验。
- 测验结果按随机样本比例估算已经认识的单词数量。
- 当一本词书的所有单词都达到最高等级时，应用会提示参加测验；测验全部通过后，词书才显示为真正完成。

## 技术栈

- React 19 + TypeScript + Vite
- React Router
- Zustand（设置、UI、学习引擎、测验）
- Dexie / IndexedDB（学习记录、成绩）
- SCSS 手写样式，无 UI 组件库
- vite-plugin-pwa / Workbox
- Playwright（页面、流程、离线验证脚本）

## 本地开发

源代码位于本仓库同级的 `jsbdc-decomp/app` 目录。

```bash
cd jsbdc-decomp/app
npm install
npm run dev
```

生产构建：

```bash
cd jsbdc-decomp/app
npm run build
```

构建默认使用相对基路径，同一份产物既能部署在域名根路径（如 Cloudflare Pages），也能部署在 `/jsbdc/` 子路径（GitHub Pages）。然后把 `app/dist` 的内容复制到本仓库的 `docs/` 目录。

- GitHub Pages：使用 `main` 分支的 `/docs` 目录发布，`404.html` 与 `.nojekyll` 用于 SPA 路由。
- Cloudflare Pages：输出目录可设为 `docs`，`_redirects` 已配置 `/* /index.html 200` 的 SPA 回退。

## 词库数据

词库和素材来自逆向工程结果，生成脚本位于 `jsbdc-decomp/app/tools/convert-data.mjs`。

```bash
npm run data
```

日语词书由 `jsbdc-decomp/app/tools/build-japanese-data.mjs` 生成，原始数据放在 `tools/vendor/ja/`。

注意：`convert-data.mjs` 只生成原始英语词书；多邻国 CEFR 词书、日语词书和补充词条是在此基础上单独合并的，直接重跑脚本会覆盖这些新增内容。

## 第三方数据

日语词条、读音、中文释义和例句来自公开学习资料，详见 [DATA-LICENSES.md](DATA-LICENSES.md)。应用代码使用 GPLv3；第三方数据保留其原始许可。

## 许可证

本项目使用 **GPLv3** 许可证，详见 [LICENSE](LICENSE)。

原版作者：DerekXu。本项目为非官方个人重写版，仅用于学习与交流。
