# 星潮 · TIDE OF STARS

[**进入交互星海**](https://boyuhappy2018-eng.github.io/tide-of-stars/)　·　[4K 宽银幕预告](https://boyuhappy2018-eng.github.io/tide-of-stars/film/Tide-of-Stars.mp4)　·　[下载单文件网页](https://github.com/boyuhappy2018-eng/tide-of-stars/raw/refs/heads/main/index.html)　·　[下载 Blender 场景](https://github.com/boyuhappy2018-eng/tide-of-stars/raw/refs/heads/main/Tide-of-Stars.blend)

[![星潮，一头身披星图的座头鲸跃出海面，背后是金色天文仪与日蚀](film/breach.jpg)](https://boyuhappy2018-eng.github.io/tide-of-stars/)

一头座头鲸从深海游向日蚀。跟它潜入鱼群，飞过鲸背，或者把时间停在浪花升起的一瞬，在空中画出自己的星座。

**Tide of Stars** is an interactive, real-time 3D ocean. Draw a constellation, move around it, and watch the stars catch the light. Choose **自由探索** to explore or **看预告** for a 28-second guided journey.

## 在星海里

进入 **自由探索**。底部六个机位分别是深海、随游、破海、鲸背、凌空和星盘。每个机位都可以停留，鱼群、鲸鳍、潮汐和星盘会继续运动。

| 想做什么 | 操作 |
| --- | --- |
| 换一个视角 | 拖动环视，滚轮或双指缩放。点击左下方轨道图标自动环绕 |
| 唤起鱼群和光环 | 轻点画面。触点的横向位置会改变音高，点在海面上还会泛起涟漪 |
| 绘制立体星座 | 选择右上方的「绘星」并拖动。点「完成」后再旋转镜头。每个机位分别保留本次会话的笔画 |
| 调色与慢动作 | 右上方滑杆图标可以选择湛蓝、紫夜或琥珀，调整辉光和 0.1× 至 2× 时间流速 |
| 收藏画面 | 按空格定格，调整构图，点击相机图标保存无界面 PNG |

键盘支持 **1–6** 切换机位、**D** 绘星、**R** 复位、**H** 隐藏界面、**S** 保存画面、**M** 静音、**F** 全屏。点击左上角回到封面。刷新网页会清空绘星记录。

![深海鱼群、鲸尾与水面光束](film/ascent.jpg)

## 打开方式

直接访问[网页](https://boyuhappy2018-eng.github.io/tide-of-stars/)，或把 [index.html](index.html) 下载到电脑后双击打开。离线文件内含三维模型、着色器、镜头和音乐，不需要包管理器或本地服务器。请使用支持 WebGL 2、硬件加速与 DecompressionStream 的现代浏览器。手机可竖屏操作，横屏能看到更完整的宽银幕构图。

网页中的预告使用实时渲染，观看过程中仍能转动视角。右上角的 4K 链接会在线打开[独立影片](film/Tide-of-Stars.mp4)。影片为 3840 × 1600、24 fps、28 秒，配有 48 kHz 立体声音乐。完整仓库中也包含 MP4，下载后可离线观看。

## 从模型到画面

- [座头鲸](studio/whale.py) 由截面曲线生成，腹褶、胸鳍、眼睛和星纹都是独立几何结构。[天文仪](studio/orrery.py) 含多组可分别旋转的金属轨道。两者合计 212,996 个三角面。
- [WebGL 渲染器](studio/player.js) 使用 [GLSL](shaders/) 绘制水下焦散、极光、日冕、山脊、鱼群和光迹。海面单独渲染镜像视角，再根据波纹扰动反射。绘星笔触沿相机射线写入世界坐标。
- [自由探索的环境声](studio/ambient.js) 根据深度与触点实时合成。影片的[配乐与拟音](studio/score.py) 使用数值合成生成弦乐、铜管、鲸声和浪花。
- [Blender 场景](Tide-of-Stars.blend) 保存了可编辑的鲸、形态键、星盘、海面、灯光与 672 帧时间线。打开时位于第 529 帧，切至渲染视图可查看 Cycles 材质。它与网页共用主要模型和[分镜](studio/voyage.py)，各自独立实现材质、水面和天空，画面会有差异。
- [影片渲染器](studio/render.cpp) 在 macOS 上离屏运行同一套着色器。每帧使用两个时间采样，以 4800 × 2000 绘制后缩至 3840 × 1600，最后加入双语片名和原声。

![极光下的鲸鱼、流星与日蚀](film/eclipse.jpg)

## 重新生成

在项目根目录运行。仅浏览作品无需执行以下步骤。构建脚本会重新写入同名资源，请先保存自己的修改。

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
mkdir -p build
python studio/pack.py
python studio/voyage.py
python studio/score.py build/score.wav
python studio/package_web.py
```

使用 Blender 4.5 LTS 重建可编辑场景。将下方的 blender 换为本机可执行文件路径即可。

```sh
blender --background --factory-startup --python studio/atelier.py
```

在装有 Xcode Command Line Tools、宋体和 Baskerville 字体的 Mac 上重建影片。可添加 `--draft --out build/draft.mp4` 快速预览。

```sh
clang++ -std=c++17 -O3 studio/render.cpp -framework OpenGL -o build/render
python studio/film.py
```

网页的可编辑入口是 [studio/theatre.html](studio/theatre.html)。修改界面、音效或着色器后，运行 `python studio/package_web.py` 更新单文件网页。
