# 不背公式解魔方

一个可交互的 3D 魔方教程。15 课，从转动记号讲到完整复原，不需要背公式。

内容改编自 Philo Li 的文章[《如何不背公式解开魔方：小学生也能看懂》](https://philoli.com/zh/blog/solve-rubiks-cube-without-formulas)。

## 怎么用

用浏览器打开 `index.html`。只有这一个文件，不需要安装，不需要构建。

- 一直按绿色按钮，就能把整个教程看完。
- 手指或鼠标拖动魔方，可以换角度看。
- 每课最下面有转动按钮，可以自己转。

## 和原文不同的地方

- 搭桥的走法用的是原文附录里的那一串。原文正文里的分段走法，用程序跑出来搭不成桥。
- 搭桥之后的走法（四个角、最后六块棱）是按原文的方法用程序搜索出来的，原文没有给这个打乱的具体步骤。
- 讲解文字是重写的。

## 检查

```sh
node scripts/check-rules.mjs   # 魔方模型和课程数据
sh scripts/gate.sh             # push 前和 CI 跑的同一个入口
git config core.hooksPath .githooks   # 每次 clone 后做一次
```

每条检查对应 `FEATURES.md` 里的一行。

## 许可

本仓库是原文的改编作品，按 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans) 分享：可以转载和改编，需要署名、不能商用、改编后用同一许可。详见 `LICENSE.md`。
