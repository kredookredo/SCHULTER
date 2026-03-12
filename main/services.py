from django.core.cache import cache
from .models import Translation

def get_translation(key, language):
    """
    Retrieves translation from database with caching.
    """
    cache_key = f"trans_{language}_{key}"
    translated_text = cache.get(cache_key)
    
    if translated_text is None:
        try:
            trans = Translation.objects.get(key=key, language=language)
            translated_text = trans.text
        except Translation.DoesNotExist:
            translated_text = key
        
        # Cache for 1 hour
        cache.set(cache_key, translated_text, 3600)
        
    return translated_text
