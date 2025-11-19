// 售货机类
class VendingMachine {
    constructor() {
        // 初始化商品数据
        this.products = [
            { name: "可乐", price: 3.0, stock: 5 },
            { name: "雪碧", price: 3.0, stock: 3 },
            { name: "矿泉水", price: 2.0, stock: 8 },
            { name: "薯片", price: 5.0, stock: 4 },
            { name: "巧克力", price: 4.0, stock: 2 }
        ];

        // 页面加载完成后初始化
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.init();
            });
        } else {
            this.init();
        }
    }

    // 初始化
    init() {
        this.listProducts();
        this.updateSellDropdown();
    }

    // 列出所有商品
    listProducts() {
        const productListDiv = document.getElementById('productList');

        if (this.products.length === 0) {
            productListDiv.innerHTML = '<p>暂无商品</p>';
            return;
        }

        let html = `
            <table>
                <thead>
                    <tr>
                        <th>商品名称</th>
                        <th>价格</th>
                        <th>库存</th>
                    </tr>
                </thead>
                <tbody>
        `;

        this.products.forEach(product => {
            html += `
                <tr>
                    <td>${product.name}</td>
                    <td>¥${product.price.toFixed(2)}</td>
                    <td>${product.stock}</td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        `;

        productListDiv.innerHTML = html;
    }

    // 补货功能
    restockProduct(name, quantity) {
        // 查找商品
        const product = this.products.find(p => p.name === name);

        if (!product) {
            return { success: false, message: `商品 "${name}" 不存在` };
        }

        if (quantity <= 0) {
            return { success: false, message: "补货数量必须大于0" };
        }

        // 增加库存
        product.stock += quantity;

        return {
            success: true,
            message: `补货成功！"${name}" 增加了 ${quantity} 件库存，当前库存为 ${product.stock} 件`
        };
    }

    // 销售商品
    sellProduct(name, quantity, amount) {
        // 查找商品
        const product = this.products.find(p => p.name === name);

        if (!product) {
            return { success: false, message: `商品 "${name}" 不存在` };
        }

        // 检查数量
        if (quantity <= 0) {
            return { success: false, message: "购买数量必须大于0" };
        }

        // 检查库存
        if (product.stock < quantity) {
            return { success: false, message: `库存不足！"${name}" 当前库存为 ${product.stock} 件` };
        }

        // 计算总价格
        const totalPrice = product.price * quantity;

        // 检查金额是否足够
        if (amount < totalPrice) {
            const needed = totalPrice - amount;
            return {
                success: false,
                message: `金额不足！还需 ¥${needed.toFixed(2)}，总共需要 ¥${totalPrice.toFixed(2)}`
            };
        }

        // 扣减库存
        product.stock -= quantity;

        // 计算找零
        const change = amount - totalPrice;

        return {
            success: true,
            message: `购买成功！购买了 ${quantity} 件 "${name}"，总价 ¥${totalPrice.toFixed(2)}，找零 ¥${change.toFixed(2)}`
        };
    }

    // 更新销售下拉框
    updateSellDropdown() {
        const select = document.getElementById('sellName');
        if (!select) return;

        // 保存当前选择
        const currentValue = select.value;

        // 清空选项
        select.innerHTML = '<option value="">请选择商品</option>';

        // 添加商品选项
        this.products.forEach(product => {
            const option = document.createElement('option');
            option.value = product.name;
            option.textContent = `${product.name} (¥${product.price.toFixed(2)}, 库存:${product.stock})`;
            select.appendChild(option);
        });

        // 恢复选择
        if (currentValue) {
            select.value = currentValue;
        }
    }
}

// 创建售货机实例
const vendingMachine = new VendingMachine();

// 全局函数 - 列出商品
function listProducts() {
    vendingMachine.listProducts();
    vendingMachine.updateSellDropdown();
}

// 全局函数 - 补货
function restockProduct() {
    const name = document.getElementById('restockName').value.trim();
    const quantity = parseInt(document.getElementById('restockQuantity').value);

    const messageDiv = document.getElementById('restockMessage');

    if (!name) {
        showMessage(messageDiv, '请输入商品名称', 'error');
        return;
    }

    if (isNaN(quantity) || quantity <= 0) {
        showMessage(messageDiv, '请输入有效的补货数量', 'error');
        return;
    }

    const result = vendingMachine.restockProduct(name, quantity);

    if (result.success) {
        showMessage(messageDiv, result.message, 'success');
        // 刷新显示
        listProducts();
        // 清空输入
        document.getElementById('restockName').value = '';
        document.getElementById('restockQuantity').value = '';
    } else {
        showMessage(messageDiv, result.message, 'error');
    }
}

// 全局函数 - 销售
function sellProduct() {
    const name = document.getElementById('sellName').value;
    const quantity = parseInt(document.getElementById('sellQuantity').value);
    const amount = parseFloat(document.getElementById('sellAmount').value);

    const messageDiv = document.getElementById('sellMessage');

    if (!name) {
        showMessage(messageDiv, '请选择商品', 'error');
        return;
    }

    if (isNaN(quantity) || quantity <= 0) {
        showMessage(messageDiv, '请输入有效的购买数量', 'error');
        return;
    }

    if (isNaN(amount) || amount < 0) {
        showMessage(messageDiv, '请输入有效的支付金额', 'error');
        return;
    }

    const result = vendingMachine.sellProduct(name, quantity, amount);

    if (result.success) {
        showMessage(messageDiv, result.message, 'success');
        // 刷新显示
        listProducts();
        // 清空金额输入
        document.getElementById('sellAmount').value = '';
    } else {
        showMessage(messageDiv, result.message, 'error');
    }
}

// 显示消息的辅助函数
function showMessage(element, message, type) {
    element.innerHTML = `<div class="message ${type}">${message}</div>`;

    // 3秒后自动清除消息
    setTimeout(() => {
        if (element.innerHTML.includes(message)) {
            element.innerHTML = '';
        }
    }, 3000);
}