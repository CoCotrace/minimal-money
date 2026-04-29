/**
 * 极简记账应用 - 前端交互与图表渲染逻辑
 */

// 全局状态
let currentType = 'expense';
let categoryChart = null;
let currentStats = null; // 保存当前统计数据

// 分类数据（预设分类）
const categories = {
    expense: ['餐饮', '交通', '购物', '娱乐', '住房', '医疗', '教育', '其他'],
    income: ['工资', '兼职', '理财', '红包', '其他']
};

// 分类颜色映射（固定颜色对应固定分类）
const categoryColors = {
    // 支出分类
    '餐饮': '#EF4444',  // 红色
    '交通': '#3B82F6',  // 蓝色
    '购物': '#F59E0B',  // 橙色
    '娱乐': '#8B5CF6',  // 紫色
    '住房': '#10B981',  // 绿色
    '医疗': '#EC4899',  // 粉色
    '教育': '#06B6D4',  // 青色
    '其他': '#6B7280',  // 灰色
    // 收入分类
    '工资': '#10B981',  // 绿色
    '兼职': '#F59E0B',  // 橙色
    '理财': '#3B82F6',  // 蓝色
    '红包': '#EF4444'   // 红色
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    initForm();
    loadTransactions();
    loadStatistics();
});

/**
 * 初始化表单
 */
function initForm() {
    // 设置默认日期为今天
    document.getElementById('date').value = new Date().toISOString().split('T')[0];

    // 类型切换按钮
    document.getElementById('btn-expense').addEventListener('click', () => switchType('expense'));
    document.getElementById('btn-income').addEventListener('click', () => switchType('income'));

    // 表单提交
    document.getElementById('transaction-form').addEventListener('submit', handleSubmit);
}

/**
 * 切换收支类型
 */
function switchType(type) {
    currentType = type;
    const btnExpense = document.getElementById('btn-expense');
    const btnIncome = document.getElementById('btn-income');
    const categorySelect = document.getElementById('category');
    const chartTitle = document.getElementById('chart-title');

    if (type === 'expense') {
        btnExpense.className = 'flex-1 py-2 rounded-md text-sm font-medium transition-colors bg-red-500 text-white';
        btnIncome.className = 'flex-1 py-2 rounded-md text-sm font-medium transition-colors text-gray-600';
        chartTitle.textContent = '支出分布';
    } else {
        btnIncome.className = 'flex-1 py-2 rounded-md text-sm font-medium transition-colors bg-green-500 text-white';
        btnExpense.className = 'flex-1 py-2 rounded-md text-sm font-medium transition-colors text-gray-600';
        chartTitle.textContent = '收入分布';
    }

    // 更新分类选项
    categorySelect.innerHTML = categories[type].map(cat =>
        `<option value="${cat}">${cat}</option>`
    ).join('');

    // 更新饼图显示
    if (currentStats) {
        const stats = type === 'expense' ? currentStats.expense_stats : currentStats.income_stats;
        renderCategoryChart(stats);
    }
}

/**
 * 处理表单提交
 */
async function handleSubmit(e) {
    e.preventDefault();

    const data = {
        amount: document.getElementById('amount').value,
        type: currentType,
        category: document.getElementById('category').value,
        note: document.getElementById('note').value,
        date: document.getElementById('date').value
    };

    try {
        const response = await fetch('/api/transactions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            showToast('保存成功', 'success');
            // 清空表单
            document.getElementById('amount').value = '';
            document.getElementById('note').value = '';
            // 刷新数据
            loadTransactions();
            loadStatistics();
        }
    } catch (error) {
        showToast('保存失败', 'error');
    }
}

/**
 * 加载交易记录
 */
async function loadTransactions() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    try {
        const response = await fetch(`/api/transactions?year=${year}&month=${month}`);
        const transactions = await response.json();

        renderTransactionList(transactions);
    } catch (error) {
        console.error('加载记录失败:', error);
    }
}

/**
 * 渲染交易记录列表
 */
function renderTransactionList(transactions) {
    const container = document.getElementById('transaction-list');
    const emptyHint = document.getElementById('empty-hint');

    if (transactions.length === 0) {
        container.innerHTML = '';
        emptyHint.classList.remove('hidden');
        return;
    }

    emptyHint.classList.add('hidden');
    container.innerHTML = transactions.map(t => `
        <div class="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
            <div>
                <p class="text-sm font-medium text-gray-800">${t.category}</p>
                <p class="text-xs text-gray-500">${t.date} ${t.note ? '· ' + t.note : ''}</p>
            </div>
            <div class="flex items-center gap-3">
                <span class="font-medium ${t.type === 'income' ? 'text-green-500' : 'text-red-500'}">
                    ${t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                </span>
                <button onclick="deleteTransaction(${t.id})" class="text-gray-400 hover:text-red-500 text-sm">
                    删除
                </button>
            </div>
        </div>
    `).join('');
}

/**
 * 删除交易记录
 */
async function deleteTransaction(id) {
    if (!confirm('确定删除这条记录吗？')) return;

    try {
        const response = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
        const result = await response.json();

        if (result.success) {
            showToast('删除成功', 'success');
            loadTransactions();
            loadStatistics();
        }
    } catch (error) {
        showToast('删除失败', 'error');
    }
}

/**
 * 加载统计数据
 */
async function loadStatistics() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    try {
        const response = await fetch(`/api/statistics?year=${year}&month=${month}`);
        const stats = await response.json();

        // 保存统计数据
        currentStats = stats;

        // 更新看板
        document.getElementById('total-income').textContent = '+' + stats.total_income.toFixed(2);
        document.getElementById('total-expense').textContent = '-' + stats.total_expense.toFixed(2);
        document.getElementById('balance').textContent = stats.balance.toFixed(2);

        // 更新图表（根据当前类型）
        const categoryStats = currentType === 'expense' ? stats.expense_stats : stats.income_stats;
        renderCategoryChart(categoryStats);
    } catch (error) {
        console.error('加载统计失败:', error);
    }
}

/**
 * 渲染分类图表
 */
function renderCategoryChart(categoryStats) {
    const ctx = document.getElementById('category-chart').getContext('2d');
    const noDataHint = document.getElementById('no-data-hint');

    const labels = Object.keys(categoryStats);
    const data = Object.values(categoryStats);

    // 更新无数据提示文本
    noDataHint.textContent = currentType === 'expense' ? '暂无支出数据' : '暂无收入数据';

    if (labels.length === 0) {
        noDataHint.classList.remove('hidden');
        if (categoryChart) {
            categoryChart.destroy();
            categoryChart = null;
        }
        return;
    }

    noDataHint.classList.add('hidden');

    // 根据分类名称获取固定颜色
    const colors = labels.map(label => categoryColors[label] || '#6B7280');

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { padding: 15 }
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.raw / total) * 100).toFixed(1);
                            return `${context.label}: ${context.raw.toFixed(2)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

/**
 * 显示 Toast 提示
 */
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `fixed top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg text-white text-sm transition-opacity duration-300 z-50 ${
        type === 'success' ? 'bg-green-500' : 'bg-red-500'
    }`;
    toast.style.opacity = '1';

    setTimeout(() => {
        toast.style.opacity = '0';
    }, 2000);
}