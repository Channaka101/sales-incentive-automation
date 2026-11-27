from django.db import models

class SlabLevel(models.Model):
    # id (AutoField PK) කියන එක Django විසින්ම auto හදනවා
    Slab_level = models.CharField(max_length=50)
    Upper_range = models.IntegerField()
    Status = models.CharField(max_length=20, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    created_user = models.TextField()

    class Meta:
        db_table = 'slab_level'

    def __str__(self):
        return self.Slab_level