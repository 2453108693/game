# 琳琳生日快乐 · Wishy 祝福页

在线版：https://2453108693.github.io/game/

# wishygifts.com/bless.html 页面源码

来源: https://wishygifts.com/bless.html?from=shop&product=bless
下载时间: 2026-12-16

## 文件说明

- bless.html              页面本体（1.3MB，内含样式、全部内联脚本，以及 iframe srcdoc 的"星河生日蛋糕"模板）
- draft-runtime.js         草稿功能
- audio-runtime.js         音乐/语音播放
- locale-defaults.js       多语言默认文本
- heart-bg-text.js         "爱心背景文字"手写字体预设（会读 heart-bg/*.jpg）
- preview-runtime.js       预览计时与场景联动
- heart-fireworks.js       爱心烟花
- mobile-sheet.js          移动端底部面板
- photo-gallery-runtime.js 照片相册
- shop.js                  商店/订单/定制面板（bless.html 里动态加载）
- opening-gift.png         开场礼盒（透明背景）
- music/wishy-default.mp3  默认背景音乐
- fonts/inter-latin-400.woff2  字体
- heart-bg/*.jpg           节日手写图预设

## 本地打开

完整解压后，双击 `bless.html`。请保留同目录中的脚本、图片、音乐和字体。建议使用支持 WebGL 2 的浏览器查看星河蛋糕。

原包未包含“回到首页”所需的 `birthday.html` 和商店后端。本次修改保留了原有导航、订单和导出逻辑。

## 开场图

使用内置图片编辑工具处理原始开场图，结果保存在 [opening-gift.png](opening-gift.png)。采用的提示词如下。

> 仅删除底部的 Wishy 字样，补全被文字遮挡的礼盒底部。保留原图的礼盒、蓝紫色蝴蝶结、粉色爱心、光环和金色星星，保持构图、色彩、质感及透明背景。居中展示完整图案，边缘留少量透明空间，不添加任何文字、标记或其他物品。
