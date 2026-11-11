"""
accounts/tests.py - Test suite for accounts and authentication.
Topic: Syllabus Phase 8 - Authentication vs Authorization.
"""

from django.core.cache import cache
from django.test import TestCase, Client
from accounts.models import User
from core.testing import make_user


class AccountsAuthTestCase(TestCase):
    """
    Test suite covering authentication, authorization, lockout, and password management.
    """

    def setUp(self):
        cache.clear()
        self.client = Client()
        self.csrf_client = Client(enforce_csrf_checks=True)

        self.password = 'StrongP@ssw0rd123!'
        self.admin = make_user(
            first_name='Chapter',
            last_name='Admin',
            email='admin@example.com',
            role='ADMIN',
            password=self.password
        )
        self.lead = make_user(
            first_name='Chapter',
            last_name='Lead',
            email='lead@example.com',
            role='LEAD',
            password=self.password
        )
        self.mentor = make_user(
            first_name='Mentor',
            last_name='One',
            email='mentor1@example.com',
            role='MENTOR',
            password=self.password
        )
        self.mentee = make_user(
            first_name='Mentee',
            last_name='One',
            email='mentee1@example.com',
            role='MENTEE',
            password=self.password
        )

    def test_login_success(self):
        # Given valid credentials
        # When logging in
        res = self.client.post(
            '/api/auth/login/',
            data={'email': 'mentor1@example.com', 'password': self.password},
            content_type='application/json'
        )
        # Then returns 200 with user data
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn('user', data)
        self.assertEqual(data['user']['email'], 'mentor1@example.com')
        self.assertEqual(data['user']['role'], 'MENTOR')

    def test_login_case_insensitive_email(self):
        # Given mixed-case email
        # When logging in
        res = self.client.post(
            '/api/auth/login/',
            data={'email': 'MENTOR1@EXAMPLE.COM', 'password': self.password},
            content_type='application/json'
        )
        # Then login succeeds
        self.assertEqual(res.status_code, 200)

    def test_wrong_password_returns_401(self):
        # Given invalid password
        # When logging in
        res = self.client.post(
            '/api/auth/login/',
            data={'email': 'mentor1@example.com', 'password': 'WrongPassword123!'},
            content_type='application/json'
        )
        # Then returns 401
        self.assertEqual(res.status_code, 401)
        self.assertEqual(res.json()['error'], 'Invalid email or password.')

    def test_unknown_email_returns_identical_401_error(self):
        # Given an email that does not exist
        # When logging in
        res = self.client.post(
            '/api/auth/login/',
            data={'email': 'unknown@example.com', 'password': 'AnyPassword123!'},
            content_type='application/json'
        )
        # Then returns the exact same 401 error to prevent user enumeration
        self.assertEqual(res.status_code, 401)
        self.assertEqual(res.json()['error'], 'Invalid email or password.')

    def test_login_lockout_after_five_failures(self):
        # Given 5 consecutive failed attempts
        for _ in range(5):
            self.client.post(
                '/api/auth/login/',
                data={'email': 'mentor1@example.com', 'password': 'wrong'},
                content_type='application/json'
            )
        # When attempting 6th login
        res = self.client.post(
            '/api/auth/login/',
            data={'email': 'mentor1@example.com', 'password': self.password},
            content_type='application/json'
        )
        # Then lockout triggered with 429
        self.assertEqual(res.status_code, 429)

    def test_logout_destroys_session(self):
        # Given an authenticated user
        self.client.login(username=self.mentor.email, password=self.password)
        # When calling logout
        res = self.client.post('/api/auth/logout/')
        self.assertEqual(res.status_code, 200)
        # Then /me returns 401
        me_res = self.client.get('/api/auth/me/')
        self.assertEqual(me_res.status_code, 401)

    def test_me_endpoint_for_authenticated_user(self):
        # Given an authenticated mentor
        self.client.login(username=self.mentor.email, password=self.password)
        # When calling /me
        res = self.client.get('/api/auth/me/')
        # Then returns user details
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['user']['id'], self.mentor.id)

    def test_forced_password_change_blocks_protected_endpoints(self):
        # Given a user with must_change_password=True
        user = make_user(
            email='newuser@example.com',
            role='MENTOR',
            password=self.password,
            must_change_password=True
        )
        self.client.login(username=user.email, password=self.password)
        # When accessing protected users list
        res = self.client.get('/api/auth/users/')
        # Then access is blocked with 403
        self.assertEqual(res.status_code, 403)
        self.assertIn('Password change required', res.json()['error'])

    def test_change_password_success_and_weak_password_refusal(self):
        # Given logged-in mentee
        self.client.login(username=self.mentee.email, password=self.password)

        # When setting a weak password (too short)
        res_weak = self.client.post(
            '/api/auth/change-password/',
            data={'old_password': self.password, 'new_password': 'short'},
            content_type='application/json'
        )
        # Then rejected with 400
        self.assertEqual(res_weak.status_code, 400)

        # When setting a strong password
        new_strong = 'NewStrongP@ssw0rd456!'
        res_ok = self.client.post(
            '/api/auth/change-password/',
            data={'old_password': self.password, 'new_password': new_strong},
            content_type='application/json'
        )
        self.assertEqual(res_ok.status_code, 200)

        # Then old password no longer works, new password works
        self.client.logout()
        res_old = self.client.post(
            '/api/auth/login/',
            data={'email': self.mentee.email, 'password': self.password},
            content_type='application/json'
        )
        self.assertEqual(res_old.status_code, 401)

        res_new = self.client.post(
            '/api/auth/login/',
            data={'email': self.mentee.email, 'password': new_strong},
            content_type='application/json'
        )
        self.assertEqual(res_new.status_code, 200)

    def test_users_list_accessible_only_to_admin_and_lead(self):
        # When mentee tries to list users
        self.client.login(username=self.mentee.email, password=self.password)
        res_mentee = self.client.get('/api/auth/users/')
        self.assertEqual(res_mentee.status_code, 403)

        # When mentor tries to list users
        self.client.login(username=self.mentor.email, password=self.password)
        res_mentor = self.client.get('/api/auth/users/')
        self.assertEqual(res_mentor.status_code, 403)

        # When lead lists users
        self.client.login(username=self.lead.email, password=self.password)
        res_lead = self.client.get('/api/auth/users/')
        self.assertEqual(res_lead.status_code, 200)
        self.assertIn('results', res_lead.json())

        # When admin lists users
        self.client.login(username=self.admin.email, password=self.password)
        res_admin = self.client.get('/api/auth/users/')
        self.assertEqual(res_admin.status_code, 200)

    def test_user_creation_by_admin_and_lead(self):
        self.client.login(username=self.admin.email, password=self.password)

        # When admin creates a mentee
        res = self.client.post(
            '/api/auth/users/create/',
            data={
                'first_name': 'NewMentee',
                'last_name': 'Candidate',
                'email': 'newmentee@example.com',
                'role': 'MENTEE'
            },
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 201)
        data = res.json()
        self.assertIn('temp_password', data)
        self.assertEqual(res.headers.get('Cache-Control'), 'no-store')

        # Check created user attributes
        created = User.objects.get(email='newmentee@example.com')
        self.assertTrue(created.must_change_password)
        self.assertEqual(created.created_by, self.admin)

    def test_creating_admin_or_lead_through_api_refused(self):
        self.client.login(username=self.admin.email, password=self.password)

        # When attempting to create an ADMIN
        res = self.client.post(
            '/api/auth/users/create/',
            data={'first_name': 'Super', 'email': 'badadmin@example.com', 'role': 'ADMIN'},
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 400)

        # When attempting to create a LEAD
        res_lead = self.client.post(
            '/api/auth/users/create/',
            data={'first_name': 'LeadTarget', 'email': 'badlead@example.com', 'role': 'LEAD'},
            content_type='application/json'
        )
        self.assertEqual(res_lead.status_code, 400)

    def test_duplicate_email_refused(self):
        self.client.login(username=self.admin.email, password=self.password)
        res = self.client.post(
            '/api/auth/users/create/',
            data={'first_name': 'Duplicate', 'email': self.mentor.email, 'role': 'MENTOR'},
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 400)
        self.assertIn('email', res.json()['errors'])

    def test_reset_password_by_admin(self):
        self.client.login(username=self.admin.email, password=self.password)

        # When resetting password for a mentee
        res = self.client.post(f'/api/auth/users/{self.mentee.id}/reset-password/')
        self.assertEqual(res.status_code, 200)
        temp_pw = res.json()['temp_password']
        self.assertEqual(res.headers.get('Cache-Control'), 'no-store')

        # Then mentee can login with temp password and must_change_password is True
        self.client.logout()
        login_res = self.client.post(
            '/api/auth/login/',
            data={'email': self.mentee.email, 'password': temp_pw},
            content_type='application/json'
        )
        self.assertEqual(login_res.status_code, 200)
        self.assertTrue(login_res.json()['user']['must_change_password'])

    def test_temp_password_never_exposed_in_listings(self):
        self.client.login(username=self.admin.email, password=self.password)
        res = self.client.get('/api/auth/users/')
        self.assertEqual(res.status_code, 200)
        for user in res.json()['results']:
            self.assertNotIn('temp_password', user)
            self.assertNotIn('password', user)

    def test_csrf_enforced_on_state_changing_methods(self):
        # When attempting a POST without CSRF token using CSRF-enforcing client
        res = self.csrf_client.post(
            '/api/auth/login/',
            data={'email': self.mentor.email, 'password': self.password},
            content_type='application/json'
        )
        # Then rejected with 403 CSRF verification failed
        self.assertEqual(res.status_code, 403)

