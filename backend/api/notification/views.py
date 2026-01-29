from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth.models import User
from django.conf import settings
from django.utils import timezone
from django.db import transaction
from django.db.models import Q , Sum , Avg , Max , Min
from datetime import datetime, timedelta
from django.core.exceptions import FieldError
from .decorators import api_login_required
from django.core.files.storage import default_storage
from .models import (
    UserProfile,
    BlacklistRecord,
    AuditApplication,
    Wallet,
    Transaction,
    Notification,
    Conversation,
    Message,
    Announcement,
    UserFeedback,
    OrderCategory,
    RiderSettings,
    RiderGrabRecord,
    Order
)
import json
import sys
import io
import logging
import random
import time
import hashlib
import requests
import os
import uuid


def notification_list(request):

def notification_mark_read(request, notification_id=None):

def conversation_list(request):

def message_list(request, conversation_id):

def send_message(request):

