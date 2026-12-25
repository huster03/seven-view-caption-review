# 七视角中英打标对照

[打开在线展示](https://huster03.github.io/seven-view-caption-review/) · [查看正后长焦](https://huster03.github.io/seven-view-caption-review/#DEMO/camera_rear_tele_30fov) · [下载示例标注](https://huster03.github.io/seven-view-caption-review/bilingual.jsonl)

页面内置一段原创合成的城市行车动画，七路相机同步，每路 57 帧、10 fps。可以在任意时间切换视角，核对蓝色对向车和橙色厢式货车在不同相机中的位置。示例用于说明标注格式与界面操作，不代表实拍数据或模型评测结果。

## 使用方法

- 点击相机缩略图，查看对应视频及该视角可见内容。右侧全局文本描述同一场景的全部视角。
- 切换「Cosmos 前缀版」和「无前缀原文」，核对全局开场语与相机方向。绿色背景标出前缀。
- 切换中英对照、中文或英文，下载当前格式的 JSONL 和当前相机的视频。
- 选择「导入文件」或「导入文件夹」查看本机资料。文件只在当前浏览器中读取，不会上传。刷新页面或返回演示即可退出本地查看。

## 本地数据

每个 JSONL 文件每行对应一个样本。用同一个 key 匹配两个版本。可参照 [bilingual.jsonl](bilingual.jsonl) 和 [raw-bilingual.jsonl](raw-bilingual.jsonl) 的字段。

- 全局标注使用 global_caption，分视角标注使用 view_captions。每条描述含 en 和 zh。
- 视频和封面用样本编号及相机名配对，例如 DEMO-camera_front_wide_120fov.mp4 和 DEMO-camera_front_wide_120fov.jpg。支持仅查看文字。
- 导入文件夹时，请将两份 JSONL 和对应的媒体文件放在同一目录树下，避免文件重名。

也可以下载本仓库并解压，直接打开 index.html 离线查看示例。页面不依赖外部脚本。

## Physical AI AV 数据流程文档

| 文档 | 内容 | 下载 |
|---|---|---|
| [十万条实拍数据筛选复盘](docs/physicalai-av-workflows-20261225/selection.md) | 从完整性检查、画质和轨迹评分，到预训练与 SFT 分层、七路对时及跨视角投影 | [Markdown](https://github.com/huster03/seven-view-caption-review/releases/download/physicalai-av-workflows-20261225/selection.md) |
| [七视角视频打标流程](docs/physicalai-av-workflows-20261225/captioning.md) | 从 40 个窗口试标，到分路观察、全局去重、改写验收、中英对照与训练接入 | [Markdown](https://github.com/huster03/seven-view-caption-review/releases/download/physicalai-av-workflows-20261225/captioning.md) |

[打包下载两份文档](https://github.com/huster03/seven-view-caption-review/releases/download/physicalai-av-workflows-20261225/physicalai-av-workflows.zip) · [查看发布记录](https://github.com/huster03/seven-view-caption-review/releases/tag/physicalai-av-workflows-20261225)

两份文档记录 2026 年 12 月的项目实验，包含方法、统计和教学示例。压缩包内只有两份 Markdown，不含实拍素材或原始标注。
