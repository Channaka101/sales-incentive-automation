from rest_framework import serializers
from .models import SlabLevel

class SlabLevelSerializer(serializers.ModelSerializer):
    class Meta:
        model = SlabLevel
        fields = '__all__'