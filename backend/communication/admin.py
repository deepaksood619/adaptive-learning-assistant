from django.contrib import admin
from .models import Message, Notification

class MessageAdmin(admin.ModelAdmin):
    list_display = ('sender', 'receiver', 'subject', 'sent_at', 'read_at',)
    list_filter = ('sent_at', 'read_at',)
    search_fields = ('sender__username', 'receiver__username', 'subject', 'body',)

class NotificationAdmin(admin.ModelAdmin):
    list_display = ('recipient', 'message', 'created_at', 'read', 'notification_type',)
    list_filter = ('created_at', 'read', 'notification_type',)
    search_fields = ('recipient__username', 'message',)

admin.site.register(Message, MessageAdmin)
admin.site.register(Notification, NotificationAdmin)
