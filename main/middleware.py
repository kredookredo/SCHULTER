from django.utils.translation import activate
from django.conf import settings

class LanguageDetectionMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # 1. Detect from URL parameter (?lang=en)
        lang = request.GET.get('lang')
        
        # 2. Detect from Cookie
        if not lang:
            lang = request.COOKIES.get(settings.LANGUAGE_COOKIE_NAME)
        
        # 3. Detect from Header (Accept-Language)
        if not lang:
            lang = request.META.get('HTTP_ACCEPT_LANGUAGE', '').split(',')[0].split('-')[0]

        # Validate language
        languages = [l[0] for l in settings.LANGUAGES]
        if lang not in languages:
            lang = settings.LANGUAGE_CODE[:2]

        activate(lang)
        request.LANGUAGE_CODE = lang
        
        response = self.get_response(request)
        
        # Set cookie if it's different or requested via URL
        if request.GET.get('lang') or request.COOKIES.get(settings.LANGUAGE_COOKIE_NAME) != lang:
            response.set_cookie(settings.LANGUAGE_COOKIE_NAME, lang)
            
        return response
