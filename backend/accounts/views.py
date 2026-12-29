from django.contrib.auth import get_user_model
from django.contrib.auth.models import update_last_login
from django.db.models import Q
from rest_framework import generics, status
from rest_framework.exceptions import AuthenticationFailed, ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import LoginSerializer, ProfileSerializer, RegisterSerializer, UserSerializer

User = get_user_model()


class RegisterView(APIView):
    """POST /api/auth/register/"""

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """POST /api/auth/login/  - body: {"email" or "username", "password"}"""

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        identifier = serializer.validated_data.get("email") or serializer.validated_data["username"]
        password = serializer.validated_data["password"]

        user = User.objects.filter(Q(email__iexact=identifier) | Q(username__iexact=identifier)).first()
        if user is None or not user.is_active or not user.check_password(password):
            raise AuthenticationFailed("Invalid email/username or password.")

        refresh = RefreshToken.for_user(user)
        update_last_login(None, user)
        return Response(
            {"access": str(refresh.access_token), "refresh": str(refresh), "user": UserSerializer(user).data}
        )


class LogoutView(APIView):
    """POST /api/auth/logout/  - body: {"refresh": "<refresh token>"} (blacklists it)"""

    def post(self, request):
        token_str = request.data.get("refresh")
        if not token_str:
            raise ValidationError({"refresh": ["This field is required."]})
        try:
            token = RefreshToken(token_str)
            if str(token.get("user_id")) != str(request.user.pk):
                raise ValidationError({"refresh": ["This token does not belong to the current user."]})
            token.blacklist()
        except TokenError:
            raise ValidationError({"refresh": ["Invalid or expired refresh token."]})
        return Response({"message": "Logged out successfully."})


class ProfileView(generics.RetrieveUpdateAPIView):
    """GET/PUT /api/auth/profile/"""

    serializer_class = ProfileSerializer
    http_method_names = ["get", "put", "head", "options"]  # PUT only, as in the API list

    def get_object(self):
        return self.request.user

    def put(self, request, *args, **kwargs):
        kwargs["partial"] = True  # allow updating just full_name or just email
        return self.update(request, *args, **kwargs)

