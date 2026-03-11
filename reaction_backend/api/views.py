import json
from django.http import JsonResponse
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.decorators import login_required
from .models import Result

@csrf_exempt
def register(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            username = data.get('username')
            password = data.get('password')
            if not username or not password:
                return JsonResponse({'error': 'Заполните все поля'}, status=400)
            if User.objects.filter(username=username).exists():
                return JsonResponse({'error': 'Пользователь уже существует'}, status=400)
            user = User.objects.create_user(username=username, password=password)
            # 17_03_ПРАВКА: автоматический вход после регистрации
            login(request, user)
            return JsonResponse({'message': 'Регистрация успешна', 'username': user.username})
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    return JsonResponse({'error': 'Метод не поддерживается'}, status=405)

@csrf_exempt
def login_view(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            username = data.get('username')
            password = data.get('password')
            user = authenticate(request, username=username, password=password)
            if user is not None:
                login(request, user)
                return JsonResponse({'message': 'Вход выполнен', 'username': user.username})
            else:
                return JsonResponse({'error': 'Неверное имя или пароль'}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    return JsonResponse({'error': 'Метод не поддерживается'}, status=405)

@login_required
def logout_view(request):
    if request.method == 'POST':
        logout(request)
        return JsonResponse({'message': 'Выход выполнен'})
    return JsonResponse({'error': 'Метод не поддерживается'}, status=405)

@login_required
@csrf_exempt
def save_result(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            score = data.get('score')
            good = data.get('good', 0)
            fallstart = data.get('fallstart', 0)
            fail = data.get('fail', 0)
            if score is None:
                return JsonResponse({'error': 'Не указан score'}, status=400)
            Result.objects.create(
                user=request.user,
                score=score,
                good=good,
                fallstart=fallstart,
                fail=fail
            )
            return JsonResponse({'message': 'Результат сохранён'})
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    return JsonResponse({'error': 'Метод не поддерживается'}, status=405)

def leaderboard(request):
    if request.method == 'GET':
        results = Result.objects.select_related('user').all()[:50]
        data = []
        for r in results:
            data.append({
                'username': r.user.username,
                'score': r.score,
                'good': r.good,
                'fallstart': r.fallstart,
                'fail': r.fail,
                'date': r.created_at.strftime('%d.%m.%y %H:%M')
            })
        return JsonResponse(data, safe=False)
    return JsonResponse({'error': 'Метод не поддерживается'}, status=405)