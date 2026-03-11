document.addEventListener('DOMContentLoaded', function() {
    const form = document.querySelector('form');
    if (!form) return;

    form.addEventListener('submit', async function(event) {
        event.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        const response = await fetch(`${API_BASE_URL}/api/login/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
            credentials: 'include',
        });

        const data = await response.json();

        if (response.ok) {
            //alert('Добро пожаловать, ' + data.username);
            window.location.href = 'index.html';   // ← изменено: теперь на главную
        } else {
            alert('Ошибка входа: ' + (data.error || 'Неверные данные'));
        }
    });
});