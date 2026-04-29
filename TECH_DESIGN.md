# 极简记账应用技术设计

## 技术栈

- 前端：HTML + 原生 JS + Tailwind CSS
- 后端：Python + Flask
- 数据库：SQLite (Flask-SQLAlchemy)
- 图表库：ECharts 或 Chart.js
- 部署：本地运行 (满足课堂演示即可)

## 项目结构

Plaintext

```
minimal_money/
  app.py           # 核心应用与路由逻辑
  models.py        # 数据库模型定义
  templates/       # HTML 视图层
    index.html     # 记账与统计单页
  static/          # 静态资源
    js/main.js     # 前端交互与图表渲染逻辑
```

## 数据模型

### Transaction（交易记录）

- id: integer (主键)
- amount: float
- type: 'income' | 'expense'
- category: string
- note: string
- date: date

## 关键技术点

1. 使用 **Flask** 搭配 **SQLite** 单文件数据库
2. 前端使用 **Fetch API** 实现无刷新的异步表单提交。
3. 后端按月聚合收支数据，前端调用图表库动态渲染可视化统计图。