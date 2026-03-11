// 09_03_ПРАВКА: отдельный файл для звуковых примеров

// Функция проигрывает звук в зависимости от типа ('green' или 'red')
function playSampleSound(type) {
    // Создаём аудиоконтекст (поддержка старых браузеров)
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Создаём генератор звука (осциллятор)
    const oscillator = audioCtx.createOscillator();
    
    // Создаём узел громкости
    const gainNode = audioCtx.createGain();
    
    // Соединяем: генератор → регулятор громкости → динамики
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    // Настраиваем тип волны и частоту в зависимости от сигнала
    if (type === 'green') {
        oscillator.type = 'sine';        // чистый тон
        oscillator.frequency.value = 880; // высокая нота (ля второй октавы)
    } else if (type === 'red') {
        oscillator.type = 'sawtooth';     // «жужжащий» звук
        oscillator.frequency.value = 440; // нота ля первой октавы
    }
    
    // Запускаем звук и останавливаем через 0.2 секунды
    oscillator.start();
    oscillator.stop(0.2);
}

// Назначаем обработчики кликов на наши элементы
// Важно: код выполняется после полной загрузки HTML, так как скрипт подключён в конце body
document.getElementById('green-sound-sample').addEventListener('click', function() {
    playSampleSound('green');
});

document.getElementById('red-sound-sample').addEventListener('click', function() {
    playSampleSound('red');
});