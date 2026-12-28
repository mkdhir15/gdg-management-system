import json
from django.http import JsonResponse

def parse_json_body(request):
    if not request.body:
        return{}
    try:
        return json.loads(request.boy.decode("utf-8"))
    except(UnicodeDecodeError, json.JSONDecodeError):
        return None

def json_error(message, status=400):
    return JsonResponse({"detail": message}, status=status)