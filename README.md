# 高中传奇十一人 · eFootball Squad Cards

高中球队 *eFootball* 风格球星卡纪念册网页，支持手机竖屏与电脑大屏。

## 功能概览
- **阵容（Game Plan）**：10 套常规阵型（`4-2-2-2`、`4-2-3-1`、`4-3-3`、`4-4-2`、`3-4-3 菱形中场`、`3-5-2`、`5-3-2`、`4-3-2-1`、`4-1-2-3`、`5-4-1`）平滑滑位、智能配阵、同人双版本防重、主教练档案与 `+2` 加成预览。
- **图鉴（Roster）**：15 张球员卡检索筛选 + 3D 倾斜全息卡面 + 六维雷达图 + 模型尺寸可视化 + 26 项实况分色数值。
- **抽卡（Special Agent）**：零中文 EN/ES 演出 + 专属 3D 几何舞台（Show Time 圆柱滚筒 / Legend 锥形漩涡 / Big Time 旋转球体 / Epic 绿电球场）+ Web Audio 合成音效。
- **制卡与编辑（Workshop）**：编辑球队信息与球员数值、上传照片制作新卡（Canvas 导出 PNG）、导出/导入 `squad.json`。

## 本地预览
```bash
npm install
npm run dev
```

## 更新球员数据与自动部署
1. 在网页「制卡」页修改数值后点击 **导出 `squad.json`**。
2. 用下载的文件覆盖 `public/data/squad.json`。
3. 提交并推送至 `main` 分支，GitHub Actions 会自动构建并发布到 GitHub Pages。
