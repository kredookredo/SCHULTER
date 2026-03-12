from django.shortcuts import render, redirect
from django.contrib import messages
from .models import ContactRequest, NewsletterSubscriber
from django.db import IntegrityError
from .services import get_translation
from django.utils.translation import get_language

def index(request):
    return render(request, 'index.html')

def privacy_policy(request):
    return render(request, 'privacy-policy.html')

def contact_view(request):
    lang = get_language()
    if request.method == 'POST':
        name = request.POST.get('name')
        email = request.POST.get('email')
        message = request.POST.get('message')

        ContactRequest.objects.create(
            name=name,
            email=email,
            message=message
        )

        messages.success(request, get_translation('msg_contact_success', lang))
        return redirect('contact')

    return render(request, 'contact-us.html')

def subscribe_view(request):
    lang = get_language()
    if request.method == 'POST':
        email = request.POST.get('email')
        
        if email:
            try:
                NewsletterSubscriber.objects.create(email=email)
                messages.success(request, get_translation('msg_subscribe_success', lang))
            except IntegrityError:
                messages.warning(request, get_translation('msg_subscribe_warning', lang))
        else:
            messages.error(request, get_translation('msg_subscribe_error', lang))

    return redirect(request.META.get('HTTP_REFERER', '/'))