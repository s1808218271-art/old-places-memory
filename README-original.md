# 微信小程序发布入口

需要上线微信小程序，请先打开 wechat-release/开始上线.md。wechat-release 是独立微信原生云开发工程，主包已做体积检查；仍需真实AppID、云环境、微信开发者工具编译及真机审核，不能把网站链接当成小程序。原网站页面未改动。

# 旧址 · 银发时光相册

当前为德国表现主义视觉的适老可交互体验站。入口为 dist/index.html；没有照片修整工作台、档案馆页面或跳转维基的按钮。

运行：node tools/serve.mjs。可用 OLDPLACES_PORT 指定端口。静态发布目录 dist，无需构建。模型、照片、Three.js 与人像分割 WASM 均随站点本地打包。

本轮功能与边界见 docs/silver-release.md。统一 SQLite 服务见 backend/README.md；原生微信小程序起步工程见 miniprogram/README.md。真实微信支付和跨用户服务尚未接入当前托管网站，不伪造已付款或全站社交数据。

验证：node tools/qa-silver.mjs、node tools/qa-media.mjs、node tools/qa-backend.mjs、node tools/qa-http.mjs。网页测试使用 4290 端口和当前环境内的 Edge/Playwright；qa-media 需要仅供测试的官方人像图片，不将其作为产品默认素材发布。

构建原生起步工程：node tools/build-miniapp.mjs，然后 node tools/enhance-miniapp.mjs。生成后仍需配置 AppID、合法域名、人像服务、支付与真机验收。

交付打包：node tools/package-silver.mjs；国内静态体验包：node tools/package-china.mjs v3。releases 下的压缩包不进入源码仓库。
