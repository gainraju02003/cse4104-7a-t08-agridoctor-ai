"""Central error handling: every error becomes the same clean JSON shape.

    {"success": false, "error": {"code": "...", "message": "...", "details": {...}}}

so the API never crashes or leaks a stack trace on invalid requests.
"""
import logging

from django.core.exceptions import PermissionDenied as DjangoPermissionDenied
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import DatabaseError
from django.http import Http404
from rest_framework import exceptions
from rest_framework.response import Response
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError

logger = logging.getLogger(__name__)


class InvalidImage(exceptions.APIException):
    status_code = 400
    default_code = "invalid_image"
    default_detail = "Only JPG and PNG images up to 5 MB are allowed."


class AIServiceError(exceptions.APIException):
    status_code = 502
    default_code = "ai_service_error"
    default_detail = "The AI analysis service is unavailable. Please try again later."


def _error(status_code, code, message, details=None):
    error = {"code": code, "message": message}
    if details is not None:
        error["details"] = details
    return Response({"success": False, "error": error}, status=status_code)


def custom_exception_handler(exc, context):
    # Missing / invalid / expired tokens
    if isinstance(exc, (InvalidToken, TokenError, exceptions.NotAuthenticated)):
        return _error(401, "not_authenticated", "Authentication token is missing, invalid, or expired.")
    if isinstance(exc, exceptions.AuthenticationFailed):
        return _error(401, "authentication_failed", str(exc.detail))

    # Normalise Django exceptions to their DRF equivalents
    if isinstance(exc, Http404):
        exc = exceptions.NotFound()
    elif isinstance(exc, DjangoPermissionDenied):
        exc = exceptions.PermissionDenied()
    elif isinstance(exc, DjangoValidationError):
        exc = exceptions.ValidationError(exc.messages)

    if isinstance(exc, exceptions.ValidationError):
        return _error(400, "validation_error", "Validation failed.", exc.detail)
    if isinstance(exc, exceptions.NotFound):
        return _error(404, "not_found", "The requested resource was not found.")
    if isinstance(exc, exceptions.PermissionDenied):
        return _error(403, "permission_denied", "You do not have permission to perform this action.")
    if isinstance(exc, exceptions.ParseError):
        return _error(400, "validation_error", "Malformed request body.")
    if isinstance(exc, exceptions.UnsupportedMediaType):
        return _error(415, "unsupported_media_type", "Unsupported content type.")
    if isinstance(exc, exceptions.MethodNotAllowed):
        return _error(405, "method_not_allowed", str(exc.detail))
    if isinstance(exc, exceptions.APIException):  # InvalidImage, AIServiceError, throttling...
        return _error(exc.status_code, exc.default_code, str(exc.detail))

    # Anything unexpected (database errors, bugs): log it, return a safe message.
    logger.exception("Unhandled API exception", exc_info=exc)
    if isinstance(exc, DatabaseError):
        return _error(500, "server_error", "A database error occurred. Please try again.")
    return _error(500, "server_error", "An unexpected server error occurred.")
