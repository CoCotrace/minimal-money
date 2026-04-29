"""
极简记账应用 - 数据库模型定义
"""
from flask_sqlalchemy import SQLAlchemy
from datetime import date

db = SQLAlchemy()


class Transaction(db.Model):
    """交易记录模型"""
    __tablename__ = 'transactions'

    id = db.Column(db.Integer, primary_key=True)
    amount = db.Column(db.Float, nullable=False)
    type = db.Column(db.String(10), nullable=False)  # 'income' | 'expense'
    category = db.Column(db.String(50), nullable=False)
    note = db.Column(db.String(50), default='')
    date = db.Column(db.Date, nullable=False, default=date.today)

    def to_dict(self):
        """转换为字典格式"""
        return {
            'id': self.id,
            'amount': self.amount,
            'type': self.type,
            'category': self.category,
            'note': self.note,
            'date': self.date.isoformat()
        }