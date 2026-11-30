# 国际老照片渠道与接入顺序

核查日期：2026-11-22。站内只有 Wikimedia Commons 已接入关键词检索，其余渠道是已核查的官方查找入口。不能把网站入口、API 可用和图片已获商品授权混为一谈。

| 渠道 | 适用方向 | 当前接入方式 | 权利与接口边界 |
| --- | --- | --- | --- |
| Wikimedia Commons | 全球城市、中文和外语街道名称 | 已有站内检索与来源详情 | 逐件保留作者、许可、原图页；不同图片可能有不同使用条件 |
| Library of Congress | 美国街景，以及世界各地影像与地图 | 原站检索；后续可接无需密钥的 JSON API | 官方有限流；逐件检查 Rights and Access，不能一概当成公共领域 |
| Europeana | 欧洲多国机构的照片、老明信片 | 原站检索；申请项目 API key 后接入 | 汇集元数据与影像链接；内容使用按单件 rights 标记与提供机构条件 |
| Historical Photographs of China | 中国城市旧影、海外家庭及机构藏片 | 原站人工寻图，项目方转达再利用申请 | 官方说明有上海交通大学托管的中国镜像；需核实可用地址及授权，不应未经确认批量镜像图片 |
| Gallica / BnF | 法国及欧洲城市、老明信片和地图 | 原站查找；可研究 SRU 接口 | 非商业与商业再利用条件不同；成册销售、营销素材需检查 BnF 商业许可 |
| NYPL Digital Collections | 纽约街景、城市生活 | 原站人工检索 | 官方旧 API 公告于 2026-08-01 停用且没有计划中的公开替代接口，不再按旧 API 建产品 |

## 原始证据

- Commons 再利用说明：https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia
- LOC API：https://www.loc.gov/apis/json-and-yaml
- Europeana 接口：https://api.europeana.eu/en
- Europeana 密钥：https://www.europeana.eu/en/how-to-register-for-and-manage-an-api-key
- Europeana 内容条件：https://www.europeana.eu/en/rights/terms-of-use
- 中国历史影像项目及再利用：https://hpcbristol.net/about
- BnF SRU：https://api.bnf.fr/fr/api-gallica-de-recherche
- Gallica 使用条件：https://gallica.bnf.fr/accueil/fr/html/conditions-dutilisation-de-gallica
- BnF 商业再利用：https://www.bnf.fr/fr/faire-une-utilisation-commerciale-dune-reproduction
- NYPL API 停用公告：https://api.repo.nypl.org/
- NYPL 查找入口：https://digitalcollections.nypl.org/

## 推荐的数据管线

先用 Commons + LOC 验证“城市、旧街名、年代”召回与人工核验；再申请 Europeana 项目密钥。HPC、地方档案馆与私人摄影者作为人工寻图渠道，NYPL 保留原站查找。

海外渠道应由服务端批量低频检索、缓存元数据；只有获得相应展示、复制和分发权限的图片才进入国内对象存储。前端读取国内图片与自建索引，避免用户打开页面就依赖海外档案站。不要架设开放转发代理或未经授权整库抓取。

统一记录：provider、recordId、originalUrl、imageUrl、creator、creditLine、license、licenseUrl、commercialUse、derivativesAllowed、captureDate、dateConfidence、placeName、placeConfidence、rightsCheckedAt、rightsEvidence。拍摄日期和上传日期分别存储；模糊年代用范围而不是虚构精确年份。

大部分开放历史馆藏更适合较早的年代。用户想找 2000—2005 年具体小区或街道时，供给可能来自仍有权利人的摄影者、地方机构或个人收藏。产品承诺应是先寻图和确认候选，再决定是否制作，不能承诺全球任意街道均有照片。
