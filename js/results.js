// js/results.js
// 09_03_ПРАВКА_бэк: добавлены столбцы good, fallstart, fail

async function RenderTable() {
    const lider_board = document.getElementById('resultsTable');
    if (!lider_board) return;

    try {
        // 09_03_ПРАВКА_ДЕПЛОЙ: заменили URL
        const response = await fetch(`${API_BASE_URL}/api/leaderboard/`, {
            credentials: 'include',
        });
        if (!response.ok) throw new Error('Ошибка загрузки');
        const results = await response.json();

        lider_board.innerHTML = '';
        results.forEach(function (result) {
            const row = document.createElement('tr');
            const td1 = document.createElement('td'); // username
            const td2 = document.createElement('td'); // score
            const td3 = document.createElement('td'); // good
            const td4 = document.createElement('td'); // fallstart
            const td5 = document.createElement('td'); // fail
            const td6 = document.createElement('td'); // date

            td1.textContent = result.username;
            td2.textContent = result.score + ' мс';
            td3.textContent = result.good;
            td4.textContent = result.fallstart;
            td5.textContent = result.fail;
            td6.textContent = result.date;

            row.appendChild(td1);
            row.appendChild(td2);
            row.appendChild(td3);
            row.appendChild(td4);
            row.appendChild(td5);
            row.appendChild(td6);
            lider_board.appendChild(row);
        });
    } catch (error) {
        console.error('Не удалось загрузить таблицу:', error);
        lider_board.innerHTML = '<tr><td colspan="6">Ошибка загрузки данных</td></tr>';
    }
}

document.addEventListener('DOMContentLoaded', RenderTable);