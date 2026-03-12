from django.db import models
from django.utils.translation import gettext_lazy as _

class Translation(models.Model):
    key = models.CharField(_("Key"), max_length=255, db_index=True)
    language = models.CharField(_("Language"), max_length=10, db_index=True)
    text = models.TextField(_("Text"))

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['key', 'language'], name='unique_translation_key_lang')
        ]
        verbose_name = _("Translation")
        verbose_name_plural = _("Translations")

    def __str__(self):
        return f"{self.key} ({self.language})"


class ContactRequest(models.Model):
    name = models.CharField(max_length=200, verbose_name="Имя")
    email = models.EmailField(verbose_name="Email")
    message = models.TextField(verbose_name="Сообщение")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Дата создания")
    is_processed = models.BooleanField(default=False, verbose_name="Обработано?")

    def __str__(self):
        return f"{self.name} - {self.email}"

    class Meta:
        verbose_name = "Заявка с сайта"
        verbose_name_plural = "Заявки с сайта"
        ordering = ['-created_at'] # Свежие заявки сверху




class NewsletterSubscriber(models.Model):
    email = models.EmailField(unique=True, verbose_name="Email подписчика")
    subscribed_at = models.DateTimeField(auto_now_add=True, verbose_name="Дата подписки")

    def __str__(self):
        return self.email

    class Meta:
        verbose_name = "Подписчик на рассылку"
        verbose_name_plural = "Подписчики на рассылку"
        ordering = ['-subscribed_at']