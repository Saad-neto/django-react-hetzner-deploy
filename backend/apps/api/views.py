from rest_framework import viewsets, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Task
from .serializers import TaskSerializer

@api_view(['GET'])
def health_check(request):
    """
    Endpoint para verificar se a API está funcionando
    """
    return Response({
        'status': 'ok',
        'message': 'API is running'
    })

class TaskViewSet(viewsets.ModelViewSet):
    """
    ViewSet para CRUD de Tasks
    """
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
