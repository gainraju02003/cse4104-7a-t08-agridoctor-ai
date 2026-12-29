from rest_framework.renderers import JSONRenderer


class EnvelopeJSONRenderer(JSONRenderer):
    """Wrap every successful response as {"success": true, "data": ...}.

    Error responses are already shaped by core.exceptions and are left alone.
    """

    def render(self, data, accepted_media_type=None, renderer_context=None):
        response = (renderer_context or {}).get("response")
        if response is not None and response.status_code < 400 and response.status_code != 204:
            data = {"success": True, "data": data}
        return super().render(data, accepted_media_type, renderer_context)
