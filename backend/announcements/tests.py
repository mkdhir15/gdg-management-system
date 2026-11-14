from django.test import TestCase, Client
from accounts.models import User
from announcements.models import Announcement


class AnnouncementsTestCase(TestCase):
    def setUp(self):
        self.client = Client()
        self.admin = User.objects.create_user(
            email='admin@gdg.org', password='Password123!', role='ADMIN',
            first_name='Admin', last_name='User', must_change_password=False
        )
        self.mentor = User.objects.create_user(
            email='mentor@gdg.org', password='Password123!', role='MENTOR',
            first_name='Mentor', last_name='User', must_change_password=False
        )
        self.mentee = User.objects.create_user(
            email='mentee@gdg.org', password='Password123!', role='MENTEE',
            first_name='Mentee', last_name='User', must_change_password=False
        )

        self.ann_all = Announcement.objects.create(
            title='General Broadcast', content='Welcome to the cohort!',
            audience='ALL', created_by=self.admin
        )
        self.ann_mentors = Announcement.objects.create(
            title='Mentor Sync Notice', content='Review guidelines',
            audience='MENTORS', created_by=self.admin
        )

    def test_audience_filtering(self):
        # Mentee sees General Broadcast but NOT Mentor Sync Notice
        self.client.force_login(self.mentee)
        res = self.client.get('/api/announcements/')
        self.assertEqual(res.status_code, 200)
        ann_ids = [a['id'] for a in res.json()['results']]
        self.assertIn(self.ann_all.id, ann_ids)
        self.assertNotIn(self.ann_mentors.id, ann_ids)

        # Mentor sees both
        self.client.force_login(self.mentor)
        res_m = self.client.get('/api/announcements/')
        self.assertEqual(res_m.status_code, 200)
        ann_ids_m = [a['id'] for a in res_m.json()['results']]
        self.assertIn(self.ann_all.id, ann_ids_m)
        self.assertIn(self.ann_mentors.id, ann_ids_m)

    def test_create_announcement_permissions(self):
        self.client.force_login(self.mentee)
        res = self.client.post(
            '/api/announcements/',
            {'title': 'Forbidden Notice', 'content': 'Test'},
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 403)

        self.client.force_login(self.admin)
        res_admin = self.client.post(
            '/api/announcements/',
            {'title': 'Hackathon Launch', 'content': 'Register before Friday.'},
            content_type='application/json'
        )
        self.assertEqual(res_admin.status_code, 201)

