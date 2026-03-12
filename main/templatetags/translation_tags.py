from django import template
from ..services import get_translation
from django.utils.translation import get_language

register = template.Library()

@register.simple_tag
def translate(key):
    lang = get_language()
    return get_translation(key, lang)
