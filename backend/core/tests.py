"""
core/tests.py - Unit tests for core helpers and utilities.
Topic: Syllabus Phase 2 - Testing and Exception Handling.
"""

from django.test import TestCase, RequestFactory
from core.helpers import (
    ApiError,
    display_name,
    user_brief,
    user_with_email,
    read_json_body,
    check_http_url,
    label_to_code,
    bool_param,
    get_order,
    paginate,
)
from core.testing import make_user


class CoreHelpersTestCase(TestCase):
    """
    Tests for core helper utilities.
    """

    def setUp(self):
        self.rf = RequestFactory()

    def test_display_name_returns_full_name(self):
        # Given a user with first and last name
        user = make_user(first_name='John', last_name='Doe')
        # When display_name is called
        name = display_name(user)
        # Then it returns "John Doe"
        self.assertEqual(name, 'John Doe')

    def test_display_name_never_reveals_email(self):
        # Given a user without names
        user = make_user(first_name='', last_name='', email='sensitive@example.com')
        # When display_name is called
        name = display_name(user)
        # Then it falls back to "Unnamed member", never email
        self.assertEqual(name, 'Unnamed member')
        self.assertNotIn('sensitive', name)

    def test_user_brief_omits_email(self):
        # Given a test mentee
        user = make_user(first_name='Jane', last_name='', email='jane@example.com', role='MENTEE')
        # When user_brief is called
        brief = user_brief(user)
        # Then email is not present
        self.assertNotIn('email', brief)
        self.assertEqual(brief['id'], user.id)
        self.assertEqual(brief['name'], 'Jane')
        self.assertEqual(brief['role'], 'MENTEE')

    def test_user_with_email_includes_email(self):
        # Given a test user
        user = make_user(first_name='Admin', email='admin@example.com', role='ADMIN')
        # When user_with_email is called
        payload = user_with_email(user)
        # Then email is present
        self.assertEqual(payload['email'], 'admin@example.com')

    def test_check_http_url_valid(self):
        # Given valid URLs
        url1 = check_http_url('https://meet.google.com/abc-defg-hij')
        url2 = check_http_url('http://example.com/test')
        # Then both succeed
        self.assertEqual(url1, 'https://meet.google.com/abc-defg-hij')
        self.assertEqual(url2, 'http://example.com/test')

    def test_check_http_url_rejects_invalid_scheme(self):
        # Given invalid schemes
        with self.assertRaises(ApiError):
            check_http_url('ftp://example.com')
        with self.assertRaises(ApiError):
            check_http_url('javascript:alert(1)')
        with self.assertRaises(ApiError):
            check_http_url('not a url')

    def test_label_to_code_mapping(self):
        mapping = {'IN_PROGRESS': 'In Progress', 'DONE': 'Done'}
        self.assertEqual(label_to_code(mapping, 'In Progress'), 'IN_PROGRESS')
        self.assertEqual(label_to_code(mapping, 'in progress'), 'IN_PROGRESS')
        self.assertEqual(label_to_code(mapping, 'IN_PROGRESS'), 'IN_PROGRESS')
        with self.assertRaises(ApiError):
            label_to_code(mapping, 'Unknown Status')

    def test_bool_param_parsing(self):
        req1 = self.rf.get('/?active=true')
        req2 = self.rf.get('/?active=1')
        req3 = self.rf.get('/?active=false')
        req4 = self.rf.get('/')
        self.assertTrue(bool_param(req1, 'active'))
        self.assertTrue(bool_param(req2, 'active'))
        self.assertFalse(bool_param(req3, 'active'))
        self.assertFalse(bool_param(req4, 'active', default=False))

    def test_get_order_whitelist(self):
        allowed = ['title', '-title', 'created_at']
        req1 = self.rf.get('/?order=title')
        req2 = self.rf.get('/?order=malicious_sql_injection')
        self.assertEqual(get_order(req1, allowed, default='created_at'), 'title')
        self.assertEqual(get_order(req2, allowed, default='created_at'), 'created_at')

    def test_read_json_body_valid(self):
        req = self.rf.post('/test', data='{"key": "value"}', content_type='application/json')
        data = read_json_body(req)
        self.assertEqual(data, {'key': 'value'})

    def test_read_json_body_invalid_raises_api_error(self):
        req = self.rf.post('/test', data='bad json', content_type='application/json')
        with self.assertRaises(ApiError) as ctx:
            read_json_body(req)
        self.assertEqual(ctx.exception.status, 400)