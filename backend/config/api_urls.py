"""API URL routes."""

from django.http import JsonResponse
from django.urls import include, path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from accounts.views import RegisterView


def health(_request):
    return JsonResponse({"status": "ok", "service": "sd-learning-tracker"})


urlpatterns = [
    path("health/", health, name="api-health"),
    path("auth/register/", RegisterView.as_view(), name="auth-register"),
    path("auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("", include("tracker.urls")),
]
