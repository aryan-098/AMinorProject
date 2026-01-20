from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import RecipeViewSet, RecommendView

router = DefaultRouter()
router.register(r"", RecipeViewSet, basename="recipe")

urlpatterns = [
    path("recommend/", RecommendView.as_view(), name="recommend"),
]

urlpatterns += router.urls
