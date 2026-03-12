from django.contrib import admin
from .models import ContactRequest, NewsletterSubscriber, Translation

@admin.register(Translation)
class TranslationAdmin(admin.ModelAdmin):
    list_display = ('key', 'language', 'text')
    list_filter = ('language',)
    search_fields = ('key', 'text')

@admin.register(ContactRequest)
class ContactRequestAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'created_at', 'is_processed') # Столбцы в таблице
    list_filter = ('is_processed', 'created_at') # Фильтры справа (по дате и статусу)
    search_fields = ('name', 'email', 'message') # Строка поиска
    list_editable = ('is_processed',) # Можно менять статус прямо в списке
    readonly_fields = ('created_at',) # Дату создания менять нельзя



@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(admin.ModelAdmin):
    list_display = ('email', 'subscribed_at')
    search_fields = ('email',)
    readonly_fields = ('subscribed_at',)