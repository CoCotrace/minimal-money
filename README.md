# Minimal Money - 极简记账应用

一个简洁的个人记账应用，支持收入/支出记录与可视化统计分析。

## 功能特性

- 记录收入与支出，支持多分类
- 按月查看交易记录
- 自动计算收支结余
- 分类饼图可视化统计
- 响应式界面，适配移动端

## 技术栈

- **后端**: Flask + SQLAlchemy
- **数据库**: SQLite
- **前端**: 原生 JavaScript + Tailwind CSS
- **图表**: Chart.js

## 快速开始

### 安装依赖

```bash
pip install flask flask-sqlalchemy
```

### 运行应用

```bash
cd minimal_money
python app.py
```

访问 http://127.0.0.1:5000 即可使用。

## 项目结构

```
minimal_money/
├── app.py              # Flask 应用与 API 路由
├── models.py           # 数据库模型定义
├── transactions.db     # SQLite 数据库（自动生成）
├── static/
│   └── js/
│       └── main.js     # 前端交互逻辑
└── templates/
    └── index.html      # 单页应用模板
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/transactions` | 获取当月交易记录 |
| POST | `/api/transactions` | 新增交易记录 |
| DELETE | `/api/transactions/<id>` | 删除交易记录 |
| GET | `/api/statistics` | 获取当月统计数据 |

## 预设分类

**支出**: 餐饮、交通、购物、娱乐、住房、医疗、教育、其他

**收入**: 工资、兼职、理财、红包、其他

## License

MIT