from rest_framework import viewsets
from .models import SlabLevel
from .serializers import SlabLevelSerializer

class SlabLevelViewSet(viewsets.ModelViewSet):
    queryset = SlabLevel.objects.all().order_by('id')
    serializer_class = SlabLevelSerializer