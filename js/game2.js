class Game {
    constructor() {
        this.canvas = document.getElementById("game");
        this.button = document.getElementById("button");
        this.ctx = this.canvas.getContext("2d");

        this.whiteScreen = new Label(0, 0, 500, 500, 'white');
        this.whiteScreen.set_text('Ждите сигнала', 'black', 36);    // 06_03_ПРАВКА: увеличен шрифт
        this.whiteScreen.set_gradient('#f0f8ff', '#ffffff');

        this.greenScreen = new Label(0, 0, 500, 500, 'white');           
        this.greenScreen.set_gradient('rgb(163, 189, 213)', '#7fafd1');

        this.redScreen = new Label(0, 0, 500, 500, 'white');
        this.redScreen.set_gradient('rgb(163, 189, 213)', '#7fafd1');

        this.blueScreen = new Label(0, 0, 500, 500, 'blue');
        this.blueScreen.set_gradient('#7f9cf5', '#4c6ef5');

        this.firstScreen = new Label(0, 0, 500, 500, '#1d008f');
        //this.firstScreen.set_text('Нажмите Играть', 'white', 36);   // 06_03_ПРАВКА: увеличен шрифт
        this.firstScreen.set_image('images/brain.jpg');

        this.finalScreen = new Label(0, 0, 500, 500, '#1d008f');
        this.finalScreen.set_image('images/brain.jpg');

        this.nowScreen = this.firstScreen;

        this.game_state = null;

        this.reaction_timer = null;
        this.waitTime = null;
        this.rectionTime = null;
        this.red_time = null;
        this.blue_time = null;

        this.good = 0;
        this.fail = 0;
        this.fallstart = 0;
        this.timeMiddle = 0;
        this.listTime = [];
        this.attempts = 0;
    }

    game_loop() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.nowScreen.draw(this.ctx);                               // 06_03_ПРАВКА: убраны shift_x, shift_y
        requestAnimationFrame(() => this.game_loop());
    }

    playSound() {
        this.audio_ctx = new AudioContext();
        this.audio_ctx.resume();
        this.ax = this.audio_ctx.createOscillator();
        this.volume = this.audio_ctx.createGain();
        this.ax.connect(this.volume);
        this.volume.connect(this.audio_ctx.destination);

        if (this.game_state === 'green') {
            this.ax.type = 'sine';
            this.ax.frequency.value = 880;
        } else {
            this.ax.type = 'sawtooth';
            this.ax.frequency.value = 440;
        }
        this.ax.start();
        this.ax.stop(0.2);
    }

    startTest() {
        if (this.attempts >= 5) {
            this.final();
        } else {
            this.attempts += 1;
            console.log('попытка');
            this.game_state = 'white';
            this.nowScreen = this.whiteScreen;
            let waiting = Math.random() * 2000 + 3000;
            this.waitTime = setTimeout(() => this.showColor(), waiting);
        }
    }

    showColor() {
        let decide = Math.random();
        if (decide < 0.5) {
            this.game_state = 'green';
            this.nowScreen = this.greenScreen;
            this.reactionTime = Date.now();
            this.playSound();
        } else {
            this.game_state = 'red';
            this.nowScreen = this.redScreen;
            this.playSound();
            this.red_time = setTimeout(() => this.startTest(), 2500);
        }
    }

    ChangeScreen(event) {
        const canPos = this.canvas.getBoundingClientRect();
        const dx = canPos.left;
        const dy = canPos.top;
        const cursorX = event.clientX - dx;
        const cursorY = event.clientY - dy;
        if (this.nowScreen.collidepoint(cursorX, cursorY)) {
            if (this.game_state === 'white') {
                this.fallstart++;
                this.showResult('Фальшстарт');
            } else if (this.game_state === 'green') {
                let time = Date.now() - this.reactionTime;
                this.listTime.push(time);
                this.good++;
                this.showResult('Реакция ' + time);
            } else if (this.game_state === 'red') {
                this.fail++;
                if (this.red_time) {
                    clearTimeout(this.red_time);
                }
                this.showResult('Зря нажал');
            } else if (this.game_state === 'blue') {
                if (this.blue_time) {
                    clearTimeout(this.blue_time);
                }
                this.startTest();
            }
        }
        this.updateStatus();
    }

    final() {
        this.updateStatus();
        this.nowScreen = this.finalScreen;
        this.game_state = 'final';
        //this.nowScreen.set_text('удачно ' + this.good + '\nошибка ' + this.fail, 'black', 36);  // 06_03_ПРАВКА: увеличен шрифт
        if (this.waitTime) {
            clearTimeout(this.waitTime);
        }
        let sum = 0;
        this.listTime.forEach(function (result) {
            sum += result;
        });
        const average = sum / this.listTime.length;
        console.log(average);
        this.saveResult(average);
    }

    async saveResult(average) {
        const score = Math.round(average);
        // 09_03_ПРАВКА_ДЕПЛОЙ: заменили жёсткий URL на переменную
        const response = await fetch(`${API_BASE_URL}/api/save_result/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                score: score,
                good: this.good,
                fallstart: this.fallstart,
                fail: this.fail
            }),
            credentials: 'include',
        });

        if (response.ok) {
            console.log('Результат сохранён на сервере');
        } else if (response.status === 403) {
            alert('Вы не авторизованы. Результат не сохранён. Пожалуйста, войдите.');
        } else {
            const data = await response.json();
            alert('Ошибка сохранения: ' + (data.error || 'Неизвестная ошибка'));
        }
    }

    showResult(writing) {
        this.updateStatus();
        this.game_state = 'blue';
        this.nowScreen = this.blueScreen;
        this.nowScreen.set_text(writing, 'black', 36);               // 06_03_ПРАВКА: увеличен шрифт
        if (this.waitTime) {
            clearTimeout(this.waitTime);
        }

        if (this.attempts < 5) {
            this.blue_time = setTimeout(() => this.startTest(), 3000);
        } else {
            setTimeout(() => this.final(), 3000);
        }
    }

    updateStatus() {
        const stat = document.getElementById('status');
        if (!stat) return;
        let text = 'Удачно ' + this.good + '\n';
        text += 'Фальшстарты ' + this.fallstart + '\n';
        text += 'Ошибки ' + this.fail + '\n';
        stat.innerText = text;
    }

    startButton() {
        this.button.textContent = 'Заново';   // <-- добавленная строка
        console.log('игра');
        this.good = 0;
        this.fail = 0;
        this.fallstart = 0;
        this.timeMiddle = 0;
        this.listTime = [];
        this.attempts = 0;
        if (this.waitTime) {
            clearTimeout(this.waitTime);
        }
        this.updateStatus();
        this.startTest();
    }
}

class Area {
    constructor(x = 0, y = 0, width = 0, height = 0, color = null) {
        this.rect = { x, y, width, height };
        this.fill_color = color;
    }

    color(new_color) {
        this.fill_color = new_color;
    }

    fill(ctx) {
        if (this.fill_color) {
            ctx.fillStyle = this.fill_color;
            ctx.fillRect(this.rect.x, this.rect.y, this.rect.width, this.rect.height);
        }
    }

    collidepoint(x, y) {
        return (
            x >= this.rect.x &&
            x <= this.rect.x + this.rect.width &&
            y >= this.rect.y &&
            y <= this.rect.y + this.rect.height
        );
    }

    move(x, y) {
        this.rect.x += x;
        this.rect.y += y;
    }
}

class Label extends Area {
    constructor(x = 0, y = 0, width = 10, height = 10, color = null) {
        super(x, y, width, height, color);
        this.text = '';
        this.text_color = 'black';
        this.font_size = 12;
        this.font_family = 'Arial';
        this.image = null;
        this.gradient = null;
    }

    set_text(text, text_color = 'black', font_size = 12) {
        this.text = text;
        this.text_color = text_color;
        this.font_size = font_size;
    }

    set_image(way) {
        this.image = new Image();
        this.image.src = way;
    }

    set_gradient(color1, color2) {
        this.gradient = {
            x0: this.rect.x,
            y0: this.rect.y,
            x1: this.rect.x + this.rect.width,
            y1: this.rect.y + this.rect.height,
            color1: color1,
            color2: color2
        };
    }

    fill(ctx) {
        if (this.gradient) {
            let grad = ctx.createLinearGradient(this.gradient.x0, this.gradient.y0, this.gradient.x1, this.gradient.y1);
            grad.addColorStop(0, this.gradient.color1);
            grad.addColorStop(1, this.gradient.color2);
            ctx.fillStyle = grad;
            ctx.fillRect(this.rect.x, this.rect.y, this.rect.width, this.rect.height);
        } else if (this.fill_color) {
            ctx.fillStyle = this.fill_color;
            ctx.fillRect(this.rect.x, this.rect.y, this.rect.width, this.rect.height);
        }
    }

    // 06_03_ПРАВКА: метод draw переработан – текст центрируется автоматически
    draw(ctx) {
        if (this.image && this.image.complete) {
            ctx.drawImage(this.image, this.rect.x, this.rect.y, this.rect.width, this.rect.height);
        } else {
            this.fill(ctx);
        }

        ctx.font = this.font_size + 'px ' + this.font_family;
        ctx.fillStyle = this.text_color;

        // Настройка центрирования
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Центр области
        const centerX = this.rect.x + this.rect.width / 2;
        const centerY = this.rect.y + this.rect.height / 2;

        ctx.fillText(this.text, centerX, centerY);
    }
}

const game = new Game();
game.updateStatus();

game.canvas.addEventListener("click", game.ChangeScreen.bind(game));
game.button.addEventListener("click", game.startButton.bind(game));
game.game_loop();