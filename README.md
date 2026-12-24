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
