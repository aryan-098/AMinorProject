from rest_framework import serializers

from .models import PantryItem


class PantryItemSerializer(serializers.ModelSerializer):
    is_low_stock = serializers.SerializerMethodField()

    class Meta:
        model = PantryItem
        fields = (
            "id",
            "name",
            "quantity",
            "unit",
            "expiry_date",
            "low_stock_threshold",
            "tags",
            "notes",
            "created_at",
            "updated_at",
            "is_low_stock",
        )

    def get_is_low_stock(self, obj):
        try:
            return obj.quantity <= obj.low_stock_threshold
        except (TypeError, ValueError):
            return False
