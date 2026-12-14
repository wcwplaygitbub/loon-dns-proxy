// SPDX-License-Identifier: GPL-3.0
// Node 20+. Offline by default. Source data and licence are in source/.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir=path.dirname(fileURLToPath(import.meta.url));
const base='87817e7477e76c6f6ce55a6ea29c44ac0279fc1c';
const positive='geolocation-cn tencent alibaba bilibili netease sina jd douyin xiaohongshu kuaishou bytedance xiaomi huawei didi unionpay zhihu douban meituan pinduoduo baidu'.split(' ');
const negative='geolocation-!cn category-ai-!cn tiktok netflix speedtest google youtube github openai telegram twitter facebook'.split(' ');
const named=['cn',...positive,...negative];
const extra='meiyou.com seeyouyima.com xmseeyouyima.com xmmeiyou.com 12306.cn 123pan.com amap.com goofish.com weibo.com qq.com jd.com taobao.com bilibili.com meituan.com 163.com weixin.com weixin.qq.com qpic.cn douban.com douyin.com alipay.com'.split(' ');
const blacklist='byteimg.com bytedance.com bytedance.net pstatp.com tlivecdn.com tlivepush.com mchost.guru xiaomimimo.com amazonaws.cn amazonaws.com.cn cloudflareglobal.net cloudflare.cn byteintl.net biliintl.com deepseek.com deepseek.cn kimi.com kimi.ai moonshot.cn doubao.com coze.cn coze.com chatglm.cn z.ai qwen.ai yuanbao.tencent.com hunyuan.tencent.com tiktokrow-cdn.com tiktoknewaccount.com byteoversea.com apple.com apple-dns.net icloud.com icloud.net mzstatic.com microsoft.com bing.com live.com office.com windows.com googleapis.com google.com telegram.org openai.com claude.com claude.ai chatgpt.com perplexity.ai grok.com x.ai meta.ai browserleaks.com dnscheck.tools dnsleaktest.com ipleak.net ipinfo.io ip.sb ip-api.com ipify.org dnsleak.com ipcheck.ing bash.ws dns.google dns.alidns.com doh.pub cloudflare-dns.com fast.com ookla.com ooklaserver.net netflix.com speedtest.net github.io pages.dev cloudfront.net cloudflare.com workers.dev amazonaws.com aliyuncs.com myqcloud.com qcloud.com coscdn.com qiniucdn.com qiniudn.com oss-cn-hangzhou.aliyuncs.com'.split(' ');
const refresh=process.argv.includes('--refresh');
const revision=refresh?(await get('https://api.github.com/repos/MetaCubeX/meta-rules-dat/commits/meta').then(r=>r.json())).sha:base;
assert(/^[a-f0-9]{40}$/.test(revision));
const out=refresh?path.join(dir,'update-'+revision.slice(0,12)):dir;
const src=path.join(out,'source');
async function get(url){const r=await fetch(url,{signal:AbortSignal.timeout(45000)}); if(!r.ok)throw Error(`${r.status} ${url}`);return r;}
if(refresh){fs.mkdirSync(src,{recursive:true});for(const name of named){const url=`https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/${revision}/geo/geosite/${name}.list`;const s=await (await get(url)).text();assert(s.length>10 && s.length<5e6);fs.writeFileSync(path.join(src,name+'.list'),s)}fs.copyFileSync(path.join(dir,'source','LICENSE'),path.join(src,'LICENSE'));}
const hash=s=>createHash('sha256').update(s).digest('hex');
const data={}, hashes={};
for (const name of named){ const s=fs.readFileSync(path.join(src,name+'.list'),'utf8'); hashes[name]=hash(s); data[name]=s.toLowerCase().split(/\r?\n/).map(t=>t.trim()).filter(Boolean).map(t=>{if(!/^(?:\+\.)?[a-z0-9_.-]+$/.test(t))throw Error('Unexpected entry '+name+' '+t); return [t.replace(/^\+\./,''),t.startsWith('+.')];}); }
assert(data.cn.length>75000 && data['geolocation-!cn'].length>15000 && data['geolocation-cn'].length>3000);
function parents(d){return d.split('.').map((_,i,a)=>a.slice(i).join('.'));}
const cn=new Set(data.cn.filter(x=>x[1]).map(x=>x[0]));
const refused=new Set([...negative.flatMap(n=>data[n].map(x=>x[0])),...blacklist]);
const containsRefused=new Set([...refused].flatMap(parents));
const picked=new Map(), omitted=new Set();
for(const [d,w] of [...positive.flatMap(n=>data[n]),...extra.map(d=>[d,true])]){
 if(!d.includes('.')||!d.split('.').every(x=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x))||/^(?:edu|com|org|net|gov|ac)\.cn$/.test(d))continue;
 if(!parents(d).some(p=>cn.has(p)))continue;
 if(parents(d).some(p=>refused.has(p)) || (w && containsRefused.has(d)) || /tiktok|netflix|openai|speedtest|chatgpt|youtube|byteoversea|intl\.|global\.|international\.|oversea|cloudflare|azure/.test(d)){omitted.add(d); continue;}
 picked.set(d,w||picked.get(d)||false);
}
const roots=[...picked].filter(([d])=>!parents(d).slice(1).some(p=>picked.get(p))).sort(([a],[b])=>a<b?-1:1);
const keys=roots.flatMap(([d,w])=>w?[d,'*.'+d]:[d]);
const match=new Set(keys);
function takes(d){return match.has(d)||parents(d).slice(1).some(p=>match.has('*.'+p));}
for(const d of refused){assert(!takes(d),'unexpected '+d);assert(!takes('probe.'+d),d);}
for(const [d,w] of roots){assert(!parents(d).some(s=>refused.has(s)));if(w)assert(!containsRefused.has(d));}
const probes='www.baidu.com www.qq.com www.taobao.com www.jd.com www.bilibili.com www.douyin.com meiyou.com common.seeyouyima.com circle.xmseeyouyima.com api.xmmeiyou.com'.split(' ');
for(const d of 'p1-tt-ipv6.byteimg.com p1-tt.byteimg.com p26-tt.byteimg.com p3-tt-ipv6.byteimg.com p9-tt.byteimg.com bytedance.com bytedance.net pstatp.com tlivecdn.com tlivepush.com trae-api-sg.mchost.guru token-plan-sgp.xiaomimimo.com token-plan-ams.xiaomimimo.com'.split(' '))assert(!takes(d),d);
for(const d of probes)if(!takes(d))console.log('MISSING',d);
assert(probes.every(takes));assert(keys.length>2500&&keys.length<20000);assert.equal(keys.length,match.size);
const header=`#!name = 国内常用应用 DNS（保守版）\n#!desc = 只将筛选出的国内域名交给阿里 DoH，其余使用主配置。无脚本、无 MITM、无业务路由。\n# GPL-3.0 | MetaCubeX/meta-rules-dat | ${revision}\n# https://github.com/MetaCubeX/meta-rules-dat/tree/${revision}/geo/geosite\n\n[Host]\n`;
const text=header+keys.map(k=>`${k} = server:https://223.5.5.5/dns-query\n`).join('');
const report={revision,root_or_exact_count:roots.length,mappings:keys.length,excluded_reference_names:refused.size,plugin_bytes:Buffer.byteLength(text),sha256:hash(text),probes,sourceHashes:hashes};
fs.writeFileSync(path.join(out,'China-Apps-DNS.lpx'),text);fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(report,null,2));fs.writeFileSync(path.join(out,'excluded.txt'),[...omitted].sort().join('\n')+'\n'); console.log(roots.length,keys.length,report.plugin_bytes,refused.size,report.sha256);


