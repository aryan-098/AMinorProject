from functools import lru_cache

from django.db.models.signals import post_save
from django.dispatch import receiver
from rest_framework import permissions, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from pantry.models import PantryItem

from .models import Recipe
from .serializers import RecipeSerializer


class RecipeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Recipe.objects.all()
    serializer_class = RecipeSerializer
    permission_classes = [permissions.IsAuthenticated]


@lru_cache(maxsize=1)
def _tfidf_cache():
    recipes = list(Recipe.objects.all())
    corpus = [" ".join(r.ingredients) for r in recipes]
    if not corpus:
        return None, None, recipes
    vectorizer = TfidfVectorizer(stop_words="english")
    matrix = vectorizer.fit_transform(corpus)
    return vectorizer, matrix, recipes


def invalidate_tfidf_cache(**kwargs):
    _tfidf_cache.cache_clear()


post_save.connect(invalidate_tfidf_cache, sender=Recipe)


class RecommendView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        ingredients = request.data.get("ingredients")
        top_n = int(request.data.get("top_n", 5))

        if not ingredients:
            pantry_items = PantryItem.objects.filter(user=request.user, quantity__gt=0)
            ingredients = [item.name for item in pantry_items]

        if not ingredients:
            return Response({"results": []})

        vectorizer, matrix, recipes = _tfidf_cache()
        if not recipes or vectorizer is None or matrix is None:
            return Response({"results": []})

        query_text = " ".join(ingredients)
        query_vec = vectorizer.transform([query_text])
        scores = cosine_similarity(query_vec, matrix).flatten()

        scored = sorted(
            zip(recipes, scores),
            key=lambda pair: pair[1],
            reverse=True,
        )[:top_n]

        data = [
            {
                "id": recipe.id,
                "title": recipe.title,
                "ingredients": recipe.ingredients,
                "instructions": recipe.instructions,
                "tags": recipe.tags,
                "cook_time_minutes": recipe.cook_time_minutes,
                "score": round(float(score), 4),
            }
            for recipe, score in scored
        ]
        return Response({"results": data})
