# 稿件审阅对照

寒假/暑假稿件的审阅对照网站：侧边目录（入选 / 未入选 / 未处理），
点击稿件查看评审意见，支持「原稿 / 修改 diff / 初步修改结果」三个视图，
原稿与修改稿使用内嵌 docx 查看器渲染。

## 技术栈

React + TypeScript + Vite + Tailwind CSS + shadcn/ui + docx-preview

## 本地运行

```bash
npm install
npm run dev        # http://localhost:3000
```

## 构建

```bash
npm run build
npx vite build --base=./   # 如需部署到子目录，用相对路径再构建一次
```

产物在 `dist/`，是纯静态站点。

## 数据更新

稿件数据由 `../_pipeline/build_data.py` 生成：

1. 把新的原稿/修改稿 zip 解压到 `../_extract/`（保持现有目录结构）
2. 更新 `../寒假.xlsx` / `../暑假.xlsx`
3. 运行 `python3 ../_pipeline/build_data.py`
4. 把生成的 `../_pipeline/out/manuscripts.json` 复制到 `public/manuscripts.json`
5. 重新 `npm run build`

## 目录说明

- `public/manuscripts.json` — 稿件数据（含评审意见与预计算 diff）
- `public/docs/` — 所有原稿与修改稿 docx 文件
- `src/components/ManuscriptView.tsx` — 稿件详情（三视图）
- `src/components/DocxViewer.tsx` — docx 渲染
- `src/components/ManuscriptSidebar.tsx` — 侧边目录
