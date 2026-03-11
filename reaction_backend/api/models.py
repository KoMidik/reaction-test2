from django.db import models
from django.contrib.auth.models import User

class Result(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='results')
    score = models.IntegerField(verbose_name='Результат (мс)')
    # 09_03_ПРАВКА_бэк: добавляем поля для статистики
    good = models.IntegerField(default=0, verbose_name='Удачно')
    fallstart = models.IntegerField(default=0, verbose_name='Фальшстарты')
    fail = models.IntegerField(default=0, verbose_name='Ошибки')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата')

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.username}: {self.score} мс (good={self.good}, fall={self.fallstart}, fail={self.fail})'