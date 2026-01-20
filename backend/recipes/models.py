from django.db import models


class Recipe(models.Model):
    title = models.CharField(max_length=200)
    ingredients = models.JSONField(default=list)
    instructions = models.TextField(blank=True)
    tags = models.JSONField(default=list, blank=True)
    cook_time_minutes = models.PositiveIntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["title"]

    def __str__(self):
        return self.title
