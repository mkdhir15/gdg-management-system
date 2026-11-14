from django.test import TestCase, Client
from accounts.models import User
from issues.models import MentorComplaint


class IssuesTestCase(TestCase):
    def setUp(self):
        self.client = Client()
        self.admin = User.objects.create_user(
            email='admin@gdg.org', password='Password123!', role='ADMIN',
            first_name='Admin', last_name='User', must_change_password=False
        )
        self.mentee1 = User.objects.create_user(
            email='mentee1@gdg.org', password='Password123!', role='MENTEE',
            first_name='Mentee', last_name='One', must_change_password=False
        )
        self.mentee2 = User.objects.create_user(
            email='mentee2@gdg.org', password='Password123!', role='MENTEE',
            first_name='Mentee', last_name='Two', must_change_password=False
        )

        self.complaint1 = MentorComplaint.objects.create(
            subject='Unprofessional behavior reported by Mentee 1',
            description='SECRET_MARKER_998877 Confidential feedback',
            priority='High',
            status='PENDING',
            created_by=self.mentee1
        )

    def test_complaints_strict_idor_isolation(self):
        # Mentee 1 sees their own complaint
        self.client.force_login(self.mentee1)
        res1 = self.client.get('/api/issues/complaints/')
        self.assertEqual(res1.status_code, 200)
        self.assertEqual(res1.json()['count'], 1)

        # Mentee 2 CANNOT see Mentee 1's complaint in list
        self.client.force_login(self.mentee2)
        res2 = self.client.get('/api/issues/complaints/')
        self.assertEqual(res2.status_code, 200)
        self.assertEqual(res2.json()['count'], 0)
        self.assertNotIn('SECRET_MARKER_998877', res2.content.decode('utf-8'))

        # Mentee 2 CANNOT access Mentee 1's complaint by ID (expect 404)
        res_direct = self.client.get(f'/api/issues/complaints/{self.complaint1.id}/')
        self.assertEqual(res_direct.status_code, 404)

        # Admin can view all complaints
        self.client.force_login(self.admin)
        res_admin = self.client.get('/api/issues/complaints/')
        self.assertEqual(res_admin.status_code, 200)
        self.assertEqual(res_admin.json()['count'], 1)
        self.assertIn('SECRET_MARKER_998877', res_admin.content.decode('utf-8'))

    def test_resolve_complaint_permissions(self):
        # Mentee cannot resolve complaint
        self.client.force_login(self.mentee1)
        res_fail = self.client.post(
            f'/api/issues/complaints/{self.complaint1.id}/resolve/',
            {'notes': 'Self-resolving'},
            content_type='application/json'
        )
        self.assertEqual(res_fail.status_code, 403)

        # Admin can resolve complaint
        self.client.force_login(self.admin)
        res_ok = self.client.post(
            f'/api/issues/complaints/{self.complaint1.id}/resolve/',
            {'notes': 'Addressed in mentor meeting.'},
            content_type='application/json'
        )
        self.assertEqual(res_ok.status_code, 200)
        self.complaint1.refresh_from_db()
        self.assertEqual(self.complaint1.status, 'RESOLVED')

    def test_dashboard_stats(self):
        self.client.force_login(self.mentee1)
        res = self.client.get('/api/dashboard/stats/')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn('totalMembers', data)
        self.assertIn('activeDomains', data)
        self.assertIn('roleSpecific', data)

