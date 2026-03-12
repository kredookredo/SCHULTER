from .services import get_translation
from django.utils.translation import get_language

class TranslationProxy:
    def __getattr__(self, key):
        lang = get_language()
        return get_translation(key, lang)

def translation_context(request):
    return {
        't': TranslationProxy(),
        'current_lang': get_language(),
    }
