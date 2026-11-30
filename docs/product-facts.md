# 本轮事实与参考

核查日期 2026-11-25。

- 用户指定 Huashu Design 仓库默认分支为 master，完整 skill 安装成功，当前元数据版本3.5.0。其三方向门允许同一项目已选定方向后的迭代；本轮沿用德国表现主义。仓库：https://github.com/alchaincyf/huashu-design
- 剪映官方列出智能抠像、调色与关键帧；本产品仅借交互思路，未声称使用剪映引擎或素材：https://www.jianying.com/
- MediaPipe Image Segmenter 官方支持图片与视频的人像/背景分割。本轮使用 npm 官方包 @mediapipe/tasks-vision 1.2.3 与官方 selfie_segmenter 模型；版本和原始URL见 dist/assets/vision/provenance.json，模型与WASM从本站加载。文档：https://ai.google.dev/edge/mediapipe/solutions/vision/image_segmenter/web_js
- 天津替换图确认显示海河与天津之眼，而不是海河水利委员会办公楼：https://commons.wikimedia.org/wiki/File:炫彩津门11Tianjin_Eye_and_Haihe_River.jpg
- 漓江替换图确认是兴坪江面：https://commons.wikimedia.org/wiki/File:Li_River_at_Xingping_1.jpg
- 武汉替换图确认是黄鹤楼实景，不用楼内模型和从楼上远眺的城景冒充楼体：https://commons.wikimedia.org/wiki/File:Yellow_Crane_Tower,_Wuhan_(10160121185).jpg
- 小程序微信登录不等于默认获得手机号。工程采用 wx.login 取得 code，再由服务端验证；AppSecret不进入小程序。支付仅在服务端返回合法签名参数时发起，不模拟支付成功。
- 微信外部朋友圈/抖音上的真实点赞留言不由本程序自动读取。站内点赞和留言为独立数据，未经跨用户后台接入时明确标记本机体验。

照片商业授权、衍生要求与音乐许可仍需按选定素材和最终经营范围核验；从公开网站下载不等同于取得所有经营用途的许可。
