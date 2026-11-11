# Topic Map: Syllabus Mapping Plan

## 1. Syllabus Topics Used

| Syllabus Topic | File & Function/Class | Backend Feature | Frontend Screen | One-Line Explanation |
|---|---|---|---|---|
| **Phase 1: Dictionaries & Status Mapping** | `accounts/views.py` `_user_payload` | Safe user JSON builder | All screens | Serializes model instances to dictionaries with exact UI key names |
| **Phase 1: Loops & Conditionals** | `accounts/management/commands/seed_members.py` | CSV row iteration & role parsing | Admin User Management | Loops over CSV rows and validates member role strings |
| **Phase 2: Custom Exceptions** | `core/helpers.py` `ApiError` | Application error handling | All screens | Carries custom status code and message cleanly through the call stack |
| **Phase 2: Decorators** | `core/helpers.py` `handle_api_errors` | Exception-to-JSON wrapper | All API endpoints | Translates raised `ApiError` instances into standardized JSON responses |
| **Phase 2: Decorators** | `accounts/permissions.py` `role_required` | Role & password-change guard | Protected routes | Protects endpoints by checking authentication, forced password change, and roles |
| **Phase 2: File Handling (CSV)** | `accounts/management/commands/seed_members.py` | Member ingestion from file | Admin Users | Uses Python standard `csv.DictReader` to safely parse member seed data |
| **Phase 3: OOP Abstraction** | `core/models.py` `TimeStampedModel` | Abstract timestamped model | All data models | Reusable base class providing automatic `created_at` and `updated_at` |
| **Phase 3: OOP Inheritance** | `accounts/models.py` `User(AbstractUser)` | Custom user entity | Authentication & User directory | Extends Django's `AbstractUser` to use email as identifier and store chapter roles |
| **Phase 4: HTTP Status Codes** | `accounts/views.py` `login_view` | Authentication endpoint | Login (`/login`) | Returns 200 for success, 400 for bad payload, 401 for wrong credentials, 429 for lockout |
| **Phase 4: Cookies & Sessions** | `accounts/views.py` `csrf_view` & `login_view` | Session-based state | Auth context | Issues HttpOnly session cookie and rotating CSRF token |
| **Phase 5: Function-Based Views** | `accounts/views.py` `users_list_view` | User catalog endpoint | Admin Users (`/admin/users`) | Clean function view with 4-step structure (input, permission, DB, JSON) |
| **Phase 5: URL Routing** | `accounts/urls.py` | Route mapping | All API calls | Directs HTTP endpoints to corresponding function views |
| **Phase 6: Django ORM Filtering** | `accounts/views.py` `users_list_view` | Role and query search | Admin Users | Filters users by role and performs case-insensitive Q searches |
| **Phase 8: Auth & Passwords** | `accounts/utils.py` `generate_temp_password` | Secure password generator | User creation & reset | Generates 14-char passwords without look-alike characters passing Django validation |

---

## 2. Topics Not Used and Why

| Syllabus Topic / Technology | Reason Not Used |
|---|---|
| **Django REST Framework (DRF)** | Project requires plain function-based views returning `JsonResponse` without external serializer abstractions. |
| **django-cors-headers** | Browser and backend are same-origin via Vite reverse proxy (`/api` -> `http://127.0.0.1:8000`), eliminating CORS overhead. |
| **JWT / Token Authentication** | Session cookies (`HttpOnly`, `SameSite=Lax`) provide higher security for browser apps and eliminate client-side token storage in localStorage. |
| **Django Signals** | Business logic is explicitly declared within view functions and model `save()` methods, keeping control flow obvious and easy to debug. |
| **Class-Based View Mixins** | Function-based views with explicit decorators follow the 4-step pattern and are far simpler to explain and trace. |
| **Async / Celery / Channels** | All operations in this project are lightweight synchronous database reads and writes. |

