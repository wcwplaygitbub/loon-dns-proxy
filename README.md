# Loon 国内常用应用 DNS

复制以下地址，在 Loon 的插件添加页面粘贴到 URL 栏，保存并启用。

```text
https://raw.githubusercontent.com/wcwplaygitbub/loon-dns-proxy/master/China-Apps-DNS.lpx
```

若从其他国内 DNS 映射插件切换，建议先停用旧插件，避免多份映射重叠。已有去广告插件可以保留。

## 作用范围

- 插件只有 `[Host]`，将命中的国内应用域名交给阿里 DoH `https://223.5.5.5/dns-query`。未命中的域名沿用主配置。
- 插件不包含脚本、证书、代理节点或业务分流规则。主配置需要单独设置默认 DNS、查询回落和 DoH 出口。域名名单与实际代理策略可能不同，不能单独保证 DNS 隐私。
- 当前版本是固定快照。仓库发布新版后可以在 Loon 中更新插件。

## 数据和构建

采用 [MetaCubeX/meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat) 的公开域名数据。将国内应用分类与 CN 名单取交集，再排除与海外服务等名单重叠的域名。数据快照位于 `source/`，版本、校验和与检查结果见 `checks.json`。

使用 Node.js 20 或更高版本运行 `node build.mjs`，即可从快照离线生成插件并执行检查。运行 `node build.mjs --refresh` 可将上游新数据和候选插件生成到单独的 `update-` 目录，供发布前核查。

本仓库按 [GPL-3.0](LICENSE) 提供。生成的插件也遵循该许可证。
