from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .analytics import build_analytics_overview


class AnalyticsOverviewView(APIView):
    """Phase 3: aggregated metrics and series for the dashboard charts."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        data = build_analytics_overview(request.user)
        return Response(data)
