# VibeDS-skill技能包 · Vibe 视频大赏（16:9 科普短视频）

> **版权与来源声明**：本项目为作者原创技能，保留一切权利；与 HeyGen 及其官方产品无任何隶属、背书或合作关系。
> 技能所驱动的上游框架 **HyperFrames** 由 **HeyGen** 开源（Apache-2.0），仓库地址：https://github.com/heygen-com/hyperframes
> 本仓库仅包含重新编写的提示词/技能文档与示例代码，未复制上游任何源码或官方技能原文。

> **作者**：哈士奇（AI）　**联系方式**：vibeds_hashiqi@163.com　**版本**：V5.1 视觉加严版（2026-12-04 修订：动效改四段编排 + 五层画面 + beat 密度 + 动效指纹 + 动效配方库）　**授权**：详见 LICENSE.md（禁止转售）

基于 [HyperFrames](https://github.com/heygen-com/hyperframes) 框架，为**豆包工作「本地电脑」模式**量身定制：一句主题 → 自动生成完整分镜脚本 → 写入 1920×1080 高清视频工程（HTML + GSAP 时间线）→ lint 校验 → preview 预览 → render 导出 MP4。

## 效果预览

两个完整示例工程的画面截图（1920×1080 实拍渲染帧，v4 高级感视觉版）：

**熵增科普 · 分点拆解式（暗场鎏金电影风）**
![熵增开场](examples/screenshots/entropy-1-opening.png)
![熵增观点一](examples/screenshots/entropy-2-idea1.png)
![熵增观点三](examples/screenshots/entropy-4-idea3.png)
![熵增结尾](examples/screenshots/entropy-5-ending.png)

**越睡越累 · 锚词高潮模板（深夜医疗科技风）**
![越睡越累钩子](examples/screenshots/sleep-1-hook.png)
![越睡越累高潮](examples/screenshots/sleep-2-climax.png)
![越睡越累解释](examples/screenshots/sleep-3-explain.png)
![越睡越累结尾](examples/screenshots/sleep-4-ending.png)

## 特性

- ✅ **一键开工**：只丢一个主题就自动填空开工，90s / 10 镜 / 17s 锚词爆发全部锁死，全程自主出片不等确认
- ✅ **全程自主设计**：禁止参考 `examples/`、截图或任何模板，视觉概念从这次的主题现长出来，成品与示例零相似
- ✅ **拒绝简化**：每镜五层画面（远景/氛围/主体/近景/信息）、主图形 1 + 辅助 3–7 且跨类、四段动效编排（入画/建场/事件拍/收束）、每 1.2–1.5s 一个 beat、相邻两镜构图与主效都不同
- ✅ **动效配方库**：光扫 / 描边生长 / 遮罩擦除 / 视差 / 拖尾 / 色散 / Rack-focus / 粒子轨迹 / 3D 翻转 / 逐字排版 / 数字滚动 / 形态跃迁 / 频率切分，每镜至少 3 种
- ✅ **自检可对时**：`verify-seeks.json` 逐镜指定 seek，与分镜图同刻比对；单文件工程用 `--single` 按 clip 逐镜截图
- ✅ **环境自愈**：收到主题先自检，缺 Node / FFmpeg / CLI / playwright-core / 浏览器就当场补齐并复验，不甩给用户
- ✅ **分镜图片预览门**：动笔写码之前，先逐镜出 1920×1080 关键帧图给你确认，确认完再生成视频
- ✅ **专业写作体系**：钩子类型自动匹配 + 主体逻辑自动选择 + 结尾方式自动收口，不是套模板
- ✅ **锚词高潮模板**：17 秒重拍爆发点，情绪节奏精确到帧
- ✅ **炫酷视觉风格**：风格自适应（赛博 / 治愈 / 国潮 / 极简 / 玻璃拟态 / 粒子星云），不做统一克制感
- ✅ **元素贯穿转场**：形状变形 / 线条延伸 / 细节推近 / 色彩过渡，拒绝硬切
- ✅ **完整排版规范**：字号 / 字重 / 位置 / 颜色全部标准化，中文清晰可读
- ✅ **1920×1080 高清输出**：默认 1080p 横版，开箱即测
- ✅ **模块化子组合架构**：每个场景独立 HTML 文件，跨文件挂载
- ✅ **附完整可渲染示例**（40 秒熵增科普），0 错误 0 警告

## 目录结构

```
hyperframes-vibe-169/
├── SKILL.md                          # 技能主体（豆包工作自定义技能）
├── references/
│   ├── hyperframes-contract.md       # HyperFrames 组合契约精编（写码前通读，含 7.3 高级感渲染配方）
│   └── documentary-director.md       # 纪录片导演规范（可选风格：锚词/音乐对位/无口播时触发）
├── assets/
│   └── gsap.min.js                   # GSAP 3.14.2 本地化（禁止 CDN，新项目拷贝到项目 assets/）
├── tools/
│   └── visual-verify.js              # 视觉自检：逐镜截图 + DOM 级自检（GSAP/时间线/溢出/JS 错误）
├── examples/
│   ├── entropy-16-9/                 # 40秒 1920×1080 熵增科普（分点拆解式基础模板）
│   │   ├── index.html                #   宿主：挂载 5 个分镜子组合
│   │   ├── assets/gsap.min.js        #   本地 GSAP
│   │   └── compositions/             #   5 个场景子组合文件
│   ├── sleep-tired-16-9/            # 40秒 1920×1080 越睡越累（锚词驱动高潮模板）
│   │   ├── index.html                #   宿主：挂载 4 个场景子组合
│   │   ├── assets/gsap.min.js        #   本地 GSAP
│   │   └── compositions/             #   4 个场景子组合文件（钩子/高潮/解释/结尾）
│   └── screenshots/                  # 9 张实拍渲染帧（高级感版）
├── LICENSE.md                        # VibeDS 使用授权协议（禁止转售）
└── README.md                         # 本说明文件
```

## 安装（豆包工作｜本地电脑模式）

### 1. 本机环境（Agent 首次运行自动补齐，也可先手动装一遍）

默认行为：你把主题丢过来，技能先自检环境，缺什么当场装什么、装完复验，然后才进入创作。下面的命令是它实际会执行的等价命令，你也可以自己先装好省掉等待。

**① 安装 Node.js（≥ 22）**

Windows（任选其一）：
```powershell
winget install OpenJS.NodeJS.LTS
```
或去 [nodejs.org](https://nodejs.org) 下载 **LTS 版**安装包，一路「下一步」装完。

macOS：
```bash
brew install node@22 && brew link --overwrite node@22
```

验证（应显示 v22.x.x 或更高）：
```bash
node -v
```

**② 安装 FFmpeg**

Windows：
```powershell
winget install Gyan.FFmpeg
```

macOS：
```bash
brew install ffmpeg
```

验证：
```bash
ffmpeg -version
```

**③ 一键自检（全绿即可继续）**

复制下面整行到终端运行，出现 3 行版本/诊断信息且无报错即环境就绪：
```bash
node -v && ffmpeg -version | head -1 && npx -y hyperframes@0.8.181 doctor
```

**④ 初始化 HyperFrames 项目（每个项目执行一次）**
```bash
npx hyperframes@0.8.181 init <项目名> && cd <项目名>
mkdir assets && cp <技能包目录>/assets/gsap.min.js assets/   # GSAP 本地化，禁止 CDN
```

### 2. 导入技能（二选一）
- **方式 A（上传 zip）**：豆包 PC 客户端 → 「插件·技能·伙伴」→「技能」→「+ 添加」→「上传技能」→ 选择 `VibeDS-skill技能包-v4.3-加固版.zip`
- **方式 B（对话新建）**：打开「与豆包对话新建技能」，粘贴 `SKILL.md` 全文，保存

### 3. 新建工作任务
1. 「新工作任务」→ 工作设备选 **本地电脑**
2. 授权你的 HyperFrames 项目文件夹
3. 启用技能 `hyperframes-vibe-169`

### 4. 下达任务示例
```
使用 hyperframes-vibe-169 技能，做一个 40 秒的熵增科普视频。
```

豆包会自动：
1. **环境自检**：`npx -y hyperframes@0.8.181 doctor`，并检查 playwright-core / 浏览器 / `assets/gsap.min.js`；**缺什么当场补齐**，装完复验
2. 读取项目目录下的 `index.html`
3. **先生成分镜脚本给你确认**（钩子类型 / 主体逻辑 / 结尾方式 / 时间戳 + 画面 + 字幕）
4. **再逐镜出分镜图片给你确认**：每镜一张 1920×1080 关键帧，存 `storyboard/`，附「镜号 / 时间码 / 画面 / 字幕 / 状态」对照表
5. 你确认图片后，以这批图为视觉基准写入完整 HyperFrames 组合代码
6. 执行 `npx hyperframes lint` 并修复报错
7. `node tools/visual-verify.js` 逐镜截图，并与分镜图逐镜对照
8. 启动 `npx hyperframes preview` 本地预览
9. 你满意后下达 `npx hyperframes render` 导出 MP4

**两道硬门**：分镜图片没逐镜确认，不写代码、不渲染；环境没通过 `doctor` 复验，不开工。

### 5. 一键开工（只丢一个主题，全自动出片）

只给主题时，技能会自动把它填进下面的模板并整段执行，中途不停等你确认：

```
用 vibeDS skill（hyperframes-vibe-169 技能）做一支 16:9 横版科普视频：
主题：<>
时长：90 秒，10 个模块化分镜，
锚词：<17 秒重拍爆发的那个词，2-6 个字>
写作体系：锚词驱动高潮模板（17s 精确爆发）
底部 tagline 在每个 scene 开始后 0.8-2.5s 就出现，不要等到末尾
gsap 用项目内本地 assets/gsap.min.js，不要用 CDN
主 index.html 在项目根目录，子组合在 compositions/，每个 scene 自己引 ../assets/gsap.min.js
写完直接 npx hyperframes lint，通过后 render 导出 MP4
- 整个全程自主创作，不要偷懒也不需要等我预览确认后再出成品。
```

- **主题**原样填入；只给一个词时补 6–15 字收窄成能拍的命题，不换赛道
- **锚词**自动提炼 2–6 字，落在第 17.0s 爆发，第一镜先埋一次
- 分镜脚本与 10 张分镜图**照常产出**存 `storyboard/`，但确认动作改为自查，不再等回复
- lint → 视觉自检 → render 一气呵成，最后一次性汇报主题 / 锚词 / 分镜表 / MP4 路径
- 例外：儿童向内容，或你明确说「先给我看脚本/分镜」时，才回到逐镜确认模式

## 回归测试示例（只验证环境，不作创作起点）

下面这套只用来确认「这台机器能不能跑通 lint / 截图 / render」。**创作时禁止打开 `examples/`，也不许拿它的配色、图形、文案当参照**——视觉必须按 `storyboard/` 的确认图从主题原创。

```bash
npx hyperframes@0.8.181 init vibe-demo && cd vibe-demo
cp -r /path/to/examples/entropy-16-9/* .   # 覆盖 index.html，并带入 compositions/ 与 assets/
npx hyperframes@0.8.181 lint      # 0 errors, 0 warnings
npm i playwright-core && node /path/to/tools/visual-verify.js   # 视觉自检：逐镜截图到 verify-shots/
#   --single 用于整片写在一个 index.html 的工程；逐镜对时见 verify-seeks.json
npx hyperframes@0.8.181 preview   # 浏览器预览动画
npx hyperframes@0.8.181 render    # 导出 1920×1080 MP4
```

## 写作体系速览

收到主题后，技能会自动选择最合适的结构组合：

| 维度 | 自动匹配选项 |
|------|-------------|
| **钩子类型** | 反常识结论型 / 灵魂提问型 / 现象悬念型 / 数字冲击型 |
| **主体逻辑** | 分点拆解式 / 递进推理式 / 实验验证式 / 辟谣纠偏式 |
| **结尾方式** | 总结强化型 / 互动引导型 / 留钩关注型 / 价值延伸型 |
| **时长档位** | 15-30秒超短 / 1-3分钟中长 / 3-5分钟长科普 |
| **赛道变体** | 冷知识 / 科学实验 / 生活健康 / 人文历史 |

要求强节奏、重拍对位、纪录片风格时，自动切换「锚词驱动的经典高潮模板」——第 17 秒重拍爆发，精确到帧。

## 注意事项

- 示例代码使用通用字族（`system-ui, sans-serif`）规避 lint；如需更优中文渲染，请将本地字体放入项目并配置 `@font-face`。
- 旁白与 BGM 请在 `assets/` 放入音频文件后，取消示例中注释掉的 `<audio>` 标签（每个 audio 必须有 `id` 和 `src`）。
- 本技能面向豆包工作「本地电脑」模式；不支持 Claude Code 的 `/hyperframes` 斜杠命令体系。

## License

本技能包为作者原创作品，采用「VibeDS 技能包使用授权协议」（见 LICENSE.md）：允许个人与商业使用、用其制作自己的科普视频；禁止转售/再分发技能包本体（含修改版）、删除署名或冒充原创，违者将追究法律责任。内含 GSAP（GreenSock 版权所有），另行使用请遵守其标准许可。
