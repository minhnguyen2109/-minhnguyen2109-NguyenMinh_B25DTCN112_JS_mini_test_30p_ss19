class ContactManager {
    constructor() {
        this.contacts = [];
        this.currentId = 1;
        this.editingId = null;
        this.init();
    }

    init() {
        this.loadFromLocalStorage();
        this.setupEventListeners();
        this.render();
    }

    setupEventListeners() {
        document.getElementById('contact-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });

        document.getElementById('contact-tbody').addEventListener('click', (e) => {
            const button = e.target;
            const row = button.closest('tr');
            if (!row) return;

            const id = parseInt(row.dataset.id);

            if (button.classList.contains('btn-edit')) {
                this.handleEdit(id);
            } else if (button.classList.contains('btn-delete')) {
                this.handleDelete(id);
            }
        });
    }

    handleSubmit() {
        const nameInput = document.getElementById('contact-name');
        const phoneInput = document.getElementById('contact-phone');
        const emailInput = document.getElementById('contact-email');

        const contact = {
            name: nameInput.value.trim(),
            phone: phoneInput.value.trim(),
            email: emailInput.value.trim()
        };

        if (!this.validateContact(contact)) {
            return;
        }

        if (this.editingId) {
            this.updateContact(this.editingId, contact);
        } else {
            this.addContact(contact);
        }

        this.resetForm();
    }

    validateContact(contact) {
        if (!contact.name) {
            alert('Vui lòng nhập họ tên');
            return false;
        }

        if (!contact.phone) {
            alert('Vui lòng nhập số điện thoại');
            return false;
        }

        const phoneRegex = /^[0-9]{10,11}$/;
        if (!phoneRegex.test(contact.phone)) {
            alert('Số điện thoại không hợp lệ (phải là 10-11 số)');
            return false;
        }

        if (!contact.email) {
            alert('Vui lòng nhập email');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(contact.email)) {
            alert('Email không hợp lệ');
            return false;
        }

        const duplicatePhone = this.contacts.some(c => 
            c.phone === contact.phone && c.id !== this.editingId
        );

        if (duplicatePhone) {
            alert('Số điện thoại đã tồn tại trong danh bạ');
            return false;
        }

        return true;
    }

    addContact(contact) {
        const newContact = {
            id: this.currentId++,
            ...contact
        };

        this.contacts.push(newContact);
        this.saveToLocalStorage();
        this.render();
        alert('Thêm danh bạ thành công!');
    }

    updateContact(id, updatedContact) {
        const index = this.contacts.findIndex(c => c.id === id);
        if (index !== -1) {
            this.contacts[index] = {
                id: id,
                ...updatedContact
            };
            this.saveToLocalStorage();
            this.render();
            this.editingId = null;

            const submitBtn = document.querySelector('.btn-add');
            submitBtn.textContent = 'Thêm';

            alert('Cập nhật danh bạ thành công!');
        }
    }

    handleEdit(id) {
        const contact = this.contacts.find(c => c.id === id);
        if (!contact) return;

        document.getElementById('contact-name').value = contact.name;
        document.getElementById('contact-phone').value = contact.phone;
        document.getElementById('contact-email').value = contact.email;

        this.editingId = id;

        const submitBtn = document.querySelector('.btn-add');
        submitBtn.textContent = 'Cập nhật';
    }

    handleDelete(id) {
        if (confirm('Bạn có chắc chắn muốn xóa danh bạ này?')) {
            this.contacts = this.contacts.filter(c => c.id !== id);
            this.saveToLocalStorage();
            this.render();

            if (this.editingId === id) {
                this.resetForm();
            }

            alert('Xóa danh bạ thành công!');
        }
    }

    resetForm() {
        document.getElementById('contact-form').reset();
        this.editingId = null;

        const submitBtn = document.querySelector('.btn-add');
        submitBtn.textContent = 'Thêm';
    }

    render() {
        const tbody = document.getElementById('contact-tbody');

        if (this.contacts.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5">
                        <div class="empty-state">
                            <p>Chưa có danh bạ nào. Hãy thêm danh bạ mới!</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        const sortedContacts = [...this.contacts].sort((a, b) => 
            a.name.localeCompare(b.name, 'vi')
        );

        let html = '';
        sortedContacts.forEach((contact, index) => {
            html += `
                <tr data-id="${contact.id}">
                    <td>${index + 1}</td>
                    <td>${this.escapeHtml(contact.name)}</td>
                    <td>${this.escapeHtml(contact.phone)}</td>
                    <td>${this.escapeHtml(contact.email)}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-edit">Sửa</button>
                            <button class="btn-delete">Xóa</button>
                        </div>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveToLocalStorage() {
        try {
            localStorage.setItem('contacts', JSON.stringify(this.contacts));
            localStorage.setItem('currentId', this.currentId.toString());
        } catch (error) {
            console.error('Lỗi khi lưu vào localStorage:', error);
        }
    }

    loadFromLocalStorage() {
        try {
            const savedContacts = localStorage.getItem('contacts');
            const savedCurrentId = localStorage.getItem('currentId');

            if (savedContacts) {
                this.contacts = JSON.parse(savedContacts);
            }

            if (savedCurrentId) {
                this.currentId = parseInt(savedCurrentId);
            } else if (this.contacts.length > 0) {
                this.currentId = Math.max(...this.contacts.map(c => c.id)) + 1;
            }
        } catch (error) {
            console.error('Lỗi khi tải từ localStorage:', error);
            this.initSampleData();
        }

        if (this.contacts.length === 0) {
            this.initSampleData();
        }
    }

    initSampleData() {
        this.contacts = [
            { id: 1, name: 'Nguyễn Văn An', phone: '0901234567', email: 'nguyenvanan@email.com' },
            { id: 2, name: 'Trần Thị Bình', phone: '0912345678', email: 'tranthibinh@email.com' },
            { id: 3, name: 'Lê Văn Cường', phone: '0923456789', email: 'levancuong@email.com' },
            { id: 4, name: 'Phạm Thị Dung', phone: '0934567890', email: 'phamthidung@email.com' },
            { id: 5, name: 'Hoàng Văn Em', phone: '0945678901', email: 'hoangvanem@email.com' }
        ];
        this.currentId = 6;
        this.saveToLocalStorage();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ContactManager();
});