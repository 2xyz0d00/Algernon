---
title: "搭建了我的第一个博客"
description: "简要说说我搭博客的过程"
pubDate: 2026-12-4
updatedDate: 2026-12-4
tags: ["blog", "github-pages","Cloudflare","astro","CN"]
important: false
importantOrder: 0
lang: cn
draft: true
---

## 前言

当我发现我有对文学表达和各种事物的记录需求时，我有时候会写在我的日记里，但是我希望写出来的东西不只限于我自己看。同时我也希望能将我脑中的所思所想展现出来，而且我的文笔也一塌糊涂，于是我就想借此来督促一下自己。偶然间了解到博客这一载体。我就想着能不能搭一个自己的博客，今年上半年我曾有过打算要是有空就搭建一个个人博客网站，记录下来对我来说有意义的内容，因为种种原因，拖到现在。得益于Dan_Arnoux，现在我的博客已经部署好了，后面我决定一边写内容一边优化我的博客。接下来就说说我搭建博客的过程吧。更详细的教程可以看看Dan_Arnoux的[如何搭建一个个人博客网站](https://danarnoux.com/blog/how-to-build-a-personal-blog-cn/)。

------

### 选择

搭建个人博客的话，建议还是找现成的模板为基础修改，并且在网络上搜索“个人博客”的话，能看到各种样式而且功能丰富的模板，这能省去很多功夫。我的需求并不复杂，有一定观赏性，能写文就够了。

于是我选择了Dan_Arnoux的[Dan's Blog](https://github.com/Dancncn/DansBlog)开源项目
既简洁又美观，项目整体相对来说不算太大，很适合我用来学习。

### 部署

有了模板后，就该考虑如何让博客跑起来了。

我是在[Cloudflare](https://dash.cloudflare.com/)加一个自己整的域名，否则用Cloudflare默认分配的域名，由于国内的DNS污染会很难访问，我从开始的Netlify转到了Cloudflare
