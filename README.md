# 雨夜回响 · Rain Echoes

> 一个关于时间，一个关于信任。

两个纯前端单文件网页小游戏。无需安装、无需联网、没有构建步骤，下载后双击 `index.html` 即可游玩。

## 在线试玩

- 主站：**https://at7th.bot.cd/**
- 备用：**https://rain-echoes.pages.dev/**
- 镜像：**https://guiji7z.github.io/rain-echoes/**

也可以直接打开：[回溯](https://at7th.bot.cd/time-rewind) · [雨夜敲门人](https://at7th.bot.cd/rain-knock)

<p align="center">
  <img src="screenshots/rewind.png" width="49%" alt="《回溯》第四关：用过去的自己按住按钮，并引开噬影" />
  <img src="screenshots/rain-knock.png" width="49%" alt="《雨夜敲门人》开场" />
</p>

## 游戏

| 游戏 | 类型 | 内容 |
|---|---|---|
| [回溯](time-rewind.html) | 平台跳跃 · 时间解谜 | 6 关主线 + 1 关挑战 · 7 枚记忆碎片 |
| [雨夜敲门人](rain-knock.html) | 文字悬疑 · 多结局 | 9 个结局 · 结局收集 |

## 快速开始

1. 下载或克隆本仓库
2. 双击 `index.html`
3. 建议使用 Chrome / Edge；《回溯》支持键盘、手机触屏和手柄

也可以用任意静态服务器：

```bash
python -m http.server 8000
# 打开 http://localhost:8000
```

## 回溯

按 `R` 回到 5 秒前，刚才那 5 秒里的你会重演动作，然后定格在最后的位置。用过去的自己按住门、当垫脚石，躲开追逐记忆的「噬影」，找回每关的记忆碎片。

- `A/D` 或 `←/→` 移动，`空格/W` 跳跃
- `R` 回溯 5 秒，`T` 重开本关
- `P` 暂停，`M` 静音
- 手机端提供屏幕按钮，横屏体验更佳；竖屏会显示可关闭的旋转提示；暂停菜单可交换左右按钮
- 支持手柄：左摇杆 / 方向键移动，`A` 跳跃，`X` 回溯，`Start` 暂停；标题、结算和暂停菜单可用方向键 + `A` 操作
- 顶部暂停按钮或 `P`：继续、重开本关、选关、静音、返回合集
- 6 关主线 + 1 关挑战，最多同时留下 3 个分身
- 挑战关会记录最快用时、最少死亡与无死亡徽章；连续失败会给出一次提示；可在标题页单独清除挑战记录
- 集齐 7 枚碎片后解锁「记忆完整」标记和一段通关后日谈
- 通关进度、记忆碎片和关卡内位置自动保存；标题页可继续、选关或恢复上次位置
- 小屏 / 横屏手机会自动切换紧凑布局，标题和结算按钮不会被挤出屏幕
- 通关界面统计记忆碎片、死亡次数与分身总数

## 雨夜敲门人

23:47，暴雨，门铃响了第三次。猫眼里的女人说有人在追她——可楼道空无一人。

- 在猫眼后观察细节、给门卫打电话，用线索解锁新的推理选项
- 顶部线索笔记本可随时翻看已获得的线索和解释，新线索会显示提醒
- 阅读设置支持正常 / 快速 / 立即显示三档文字速度；正文有键盘可操作的跳过按钮和读屏播报
- 9 个结局，包含一个隐藏结局、一个余味结局、一个邻里结局和一个善意结局
- 结局自动保存在浏览器，结局册会给出未解锁提示，并支持按解锁状态筛选
- 集齐 9 个结局后，结局册会解锁一段「雨停之后」尾声
- 中途退出会自动保存当前进度，下次可以从开场页继续
- 一周目约 15 分钟

## 项目结构

```
index.html          合集入口
time-rewind.html    回溯
rain-knock.html     雨夜敲门人
changelog.html      更新日志
404.html            404 页面
_headers            Cloudflare Pages 安全与缓存响应头
favicon.ico         站点图标（16/32/48/64）
favicon.svg         矢量站点图标
apple-touch-icon.png
icons/              PWA 图标（含 maskable）
site.webmanifest    PWA 配置
sw.js               离线缓存与更新提示
screenshots/        README 截图与分享封面（含两个游戏专属分享卡）
tests/smoke.mjs     无依赖冒烟测试
```

## 说明

- 纯 HTML / CSS / JavaScript，无外部依赖，可离线运行
- 《回溯》的音效由 WebAudio 实时合成，可在游戏内按 `M` 静音
- 结局收集、文字速度和断点进度保存在浏览器 `localStorage`
- 支持添加到手机主屏幕，并通过 Service Worker 离线游玩；检测到新版本时会提示刷新
- 支持浏览器安装提示（Chromium 桌面/安卓）；iOS 可用分享菜单添加到主屏幕
- 桌面端 Chrome / Edge 体验最佳

## 测试

```bash
node tests/smoke.mjs
```

冒烟测试会检查页面内联脚本语法、重复 id、关键功能、分享卡尺寸、PWA 配置、更新日志、缓存与安全头文件，不需要安装依赖。

## 更新日志

见 [changelog.html](changelog.html)，或在线访问 <https://at7th.bot.cd/changelog>。

## 可选：访问统计

站点没有内置第三方统计。若需要访问量数据，可在 Cloudflare Dashboard 的 **Workers & Pages → rain-echoes → Web Analytics** 中开启，并按后台提示完成；Cloudflare Pages 通常会自动注入统计脚本，无需修改本仓库代码。

## 反馈

发现问题或有建议，欢迎在 [Issues](https://github.com/GuiJi7z/rain-echoes/issues) 提出。

## License

MIT
