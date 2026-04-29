"""
极简记账应用 - 核心应用与路由逻辑
"""
from flask import Flask, render_template, request, jsonify
from datetime import datetime
from models import db, Transaction


def create_app():
    """创建 Flask 应用实例"""
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///transactions.db'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    db.init_app(app)

    with app.app_context():
        db.create_all()

    return app


# 创建应用实例
app = create_app()


# 预设分类
CATEGORIES = {
    'expense': ['餐饮', '交通', '购物', '娱乐', '住房', '医疗', '教育', '其他'],
    'income': ['工资', '兼职', '理财', '红包', '其他']
}


@app.route('/')
def index():
    """首页 - 记账与统计单页"""
    return render_template('index.html', categories=CATEGORIES)


@app.route('/api/transactions', methods=['GET'])
def get_transactions():
    """获取当月交易记录"""
    year = request.args.get('year', datetime.now().year, type=int)
    month = request.args.get('month', datetime.now().month, type=int)

    transactions = Transaction.query.filter(
        db.extract('year', Transaction.date) == year,
        db.extract('month', Transaction.date) == month
    ).order_by(Transaction.date.desc()).all()

    return jsonify([t.to_dict() for t in transactions])


@app.route('/api/transactions', methods=['POST'])
def add_transaction():
    """新增交易记录"""
    data = request.get_json()

    transaction = Transaction(
        amount=float(data['amount']),
        type=data['type'],
        category=data['category'],
        note=data.get('note', ''),
        date=datetime.strptime(data['date'], '%Y-%m-%d').date()
    )

    db.session.add(transaction)
    db.session.commit()

    return jsonify({'success': True, 'data': transaction.to_dict()})


@app.route('/api/transactions/<int:transaction_id>', methods=['DELETE'])
def delete_transaction(transaction_id):
    """删除交易记录"""
    transaction = Transaction.query.get_or_404(transaction_id)
    db.session.delete(transaction)
    db.session.commit()

    return jsonify({'success': True})


@app.route('/api/statistics', methods=['GET'])
def get_statistics():
    """获取当月统计数据"""
    year = request.args.get('year', datetime.now().year, type=int)
    month = request.args.get('month', datetime.now().month, type=int)

    transactions = Transaction.query.filter(
        db.extract('year', Transaction.date) == year,
        db.extract('month', Transaction.date) == month
    ).all()

    # 计算总收入、总支出
    total_income = sum(t.amount for t in transactions if t.type == 'income')
    total_expense = sum(t.amount for t in transactions if t.type == 'expense')

    # 按分类统计支出和收入
    expense_stats = {}
    income_stats = {}
    for t in transactions:
        if t.type == 'expense':
            expense_stats[t.category] = expense_stats.get(t.category, 0) + t.amount
        else:
            income_stats[t.category] = income_stats.get(t.category, 0) + t.amount

    return jsonify({
        'total_income': total_income,
        'total_expense': total_expense,
        'balance': total_income - total_expense,
        'expense_stats': expense_stats,
        'income_stats': income_stats
    })


if __name__ == '__main__':
    app.run(debug=True)