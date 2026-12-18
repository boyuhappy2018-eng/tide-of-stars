# 星潮 · TIDE OF STARS

[在线驾驶星鲸](https://boyuhappy2018-eng.github.io/tide-of-stars/)　·　[28 秒 4K 预告片](https://github.com/boyuhappy2018-eng/tide-of-stars/releases/download/v2.0.0/Astra-4K.mp4)　·　[单文件离线版](https://github.com/boyuhappy2018-eng/tide-of-stars/releases/download/v2.0.0/Tide-of-Stars.html)　·　[Blender 场景](https://github.com/boyuhappy2018-eng/tide-of-stars/raw/refs/heads/main/Tide-of-Stars.blend)

[![星潮封面，星鲸跃出海面，身后是日食与黄铜星盘](film/astra.jpg)](https://boyuhappy2018-eng.github.io/tide-of-stars/)

选 **星海漫游**，星鲸会自动向前游。按 S 潜入深海，等青色能量弧亮起来，按住 W 和空格冲出水面。按 C 切换到鲸眼，长按 Q 听两头幼鲸从左右两侧回应。

Tide of Stars is an original WebGL 2 flight game. Dive to store energy, break through the waves, and use your path to weave constellations. Start with **逐星之旅** for the three-act voyage or **星海漫游** for free flight. Use WASD, Space to surge, C to change cameras and P to open the photo studio.

## 航线

- **逐星之旅** 共三幕、九组星座、47 个节点。从金色星环的正面穿过，沿星流追向下一颗星。第一幕结束后解锁鲸群。穿过星盘中心，航程会接续为漫游。
- **星轨竞速** 沿同一条航线计时，低于 175 秒获星冕 S，低于 235 秒获辉光 A，其余为微芒 B。全程关闭柔和引航且不切换漫游可获得纯净领航标记。符合条件的最快轨迹以 15 Hz 记录在当前浏览器，下次竞速可见幽灵鲸。
- **无尽星潮** 持续生成新航段、变换天空色调。**星海漫游** 可以自由升潜和绘星。
- **序章** 是按需载入的 28 秒实时演出。封面右下角另有新版 4K 预告片，使用同一套 WebGL 着色器和模型逐帧录制。

| 动作 | 键鼠 |
| --- | --- |
| 升降、转向 | W / S、A / D 或方向键，也可拖动 |
| 冲刺、减速 | 空格或 Shift、X |
| 翻滚 | 双击 A / D 或按 R |
| 声呐、鲸歌 | 轻按 Q 发出半径 28 米的回声。长按 0.6 秒召唤幼鲸 |
| 视角 | C 循环，1 追尾、2 鲸眼、3 侧翼。右键拖动环视，滚轮调距 |
| 漫游、织星、拍照 | G 切换航线，T 开关飞行轨迹，P 冻结和拍照 |
| 其他 | Esc 暂停，H 隐藏仪表，M 静音，F 全屏 |

触屏可使用左下摇杆和右下按钮。也可上下滑动升潜，长按画面冲刺。标准手柄左摇杆驾驶，右摇杆环视，RT 冲刺，LT 减速，B 鲸歌，X 翻滚，Y 换视角。

## 显示和拍照

封面右上角或飞行中按 Esc 可打开设置。默认按实时帧率调整内部渲染分辨率。所有档位都使用源模型的全精度几何，主鲸与幼鲸各 130,972 个三角面，四组天文仪共 82,024 个三角面。金色星珠和喉褶有真实几何。

- **极致** 和 **无上限电影级** 均采用全尺寸反射与折射、默认 4096² 皮肤和地形贴图。可单独调整贴图尺寸和抗锯齿。电影级默认使用当前颜色及深度格式共同支持的最高 MSAA。
- **SSAA** 从 50% 一直到浏览器报告的纹理、渲染缓冲和视口上限，按物理像素计算。在 1920 × 1080 原生屏幕上设 200% 即以 3840 × 2160 渲染并下采样。高倍率和 MSAA 会叠加显存开销。硬件支持的单一尺寸不保证所有附件能同时放入显存。
- **绘星暗房** 支持环绕、视角、散景、色调、恢复后的飞行速率和笔触深度。画笔投射到相机周围的三维球面，星图留存在本机，也可导出 JSON 或复制分享链接。PNG 以带重叠边界的分块视锥渲染，支持原生、4K、5K、8K 和硬件上限，保持当前构图比例。

## 开发与验证

使用 Node.js 22+、Python 3 和支持 WebGL 2 的浏览器。源模型及网页构建产物都在仓库中。只想运行游戏时可以直接使用 Pages 或单文件离线版。

```sh
npm ci
npm run meshes
npm run build
npm run dev
```

本地服务地址为 [127.0.0.1:8467](http://127.0.0.1:8467/)。修改 src/ 或 shaders/ 后重新运行构建。网页运行时按需读取 web/sculpture.tos，解压后与 assets/sculpture_v2.bin 逐字节一致。需要离线使用时运行 npm run offline，打开 offline/Tide-of-Stars.html。

```sh
npm test
npx playwright install chromium
npm run offline
npm run e2e
TEST_8K=1 npm run e2e
```

浏览器测试可用 CHROME_PATH 指定 Chrome 可执行文件。检查范围包括三幕通关、相机定位、声呐、音频回收、控制状态、HUD 尺寸、GPU 计时和实际 PNG 导出。浏览器截图保存在 test-results 中。模拟触摸屏使用本机 GPU。

## 影像工作流

使用本机 FFmpeg 和 Playwright 录制新版 4K 预告。可先运行关键帧预览。脚本不会覆盖同名原片。

```sh
node tools/cinema/capture.mjs --proof
node tools/cinema/capture.mjs
```

原版两部 4K 影片保存在 [首版影像典藏](https://github.com/boyuhappy2018-eng/tide-of-stars/releases/tag/v1.0-cinema)。如只需最新版本可使用浅克隆。Blender 4.5 场景生成入口在 tools/cinema/atelier.py。旧版 macOS OpenGL 离线制片工具单独存放在 tools/cinema 下，其着色器和模型可从 v1.0-cinema 归档中恢复至 build/legacy。
