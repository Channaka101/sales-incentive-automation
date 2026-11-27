from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SlabLevelViewSet

router = DefaultRouter()
router.register(r'slab-level', SlabLevelViewSet, basename='slab-level')

urlpatterns = [
    path('', include(router.urls)),
]