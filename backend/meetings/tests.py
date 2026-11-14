from django.test import TestCase, Client
from django.utils import timezone
from accounts.models import User
from mentoring.models import Domain, DomainMembership
from meetings.models import Meeting


class MeetingsTestCase(TestCase):
    def setUp(self):
        self.client = Client()
        self.domain1 = Domain.objects.create(name='AI Track', slug='ai-track')
        self.domain2 = Domain.objects.create(name='Cloud Track', slug='cloud-track')

        self.admin = User.objects.create_user(
            email='admin@gdg.org', password='Password123!', role='ADMIN',
            first_name='Admin', last_name='User', must_change_password=False
        )
        self.mentor1 = User.objects.create_user(
            email='mentor1@gdg.org', password='Password123!', role='MENTOR',
            first_name='Mentor', last_name='One', must_change_password=False
        )
        self.mentor2 = User.objects.create_user(
            email='mentor2@gdg.org', password='Password123!', role='MENTOR',
            first_name='Mentor', last_name='Two', must_change_password=False
        )
        self.mentee = User.objects.create_user(
            email='mentee@gdg.org', password='Password123!', role='MENTEE',
            first_name='Mentee', last_name='User', must_change_password=False
        )

        DomainMembership.objects.create(user=self.mentee, domain=self.domain1, role='MENTEE')
        DomainMembership.objects.create(user=self.mentor1, domain=self.domain1, role='MENTOR')

        self.meeting_all = Meeting.objects.create(
            title='GDG Chapter Sync',
            starts_at=timezone.now(),
            meeting_link='https://meet.google.com/abc-defg-hij',
            target_type='ALL',
            created_by=self.admin
        )
        self.meeting_cloud = Meeting.objects.create(
            title='Cloud Architecture Sync',
            starts_at=timezone.now(),
            meeting_link='https://meet.google.com/xyz-uvwx-rst',
            domain=self.domain2,
            target_type='DOMAIN',
            created_by=self.mentor2
        )

    def test_meetings_visibility_scoping(self):
        self.client.force_login(self.mentee)
        res = self.client.get('/api/meetings/')
        self.assertEqual(res.status_code, 200)
        meeting_ids = [m['id'] for m in res.json()['results']]
        self.assertIn(self.meeting_all.id, meeting_ids)
        self.assertNotIn(self.meeting_cloud.id, meeting_ids)

    def test_create_meeting_permissions(self):
        self.client.force_login(self.mentee)
        res = self.client.post(
            '/api/meetings/',
            {
                'title': 'Unauthorized Meeting',
                'starts_at': timezone.now().isoformat(),
                'meetUrl': 'https://meet.google.com/test-meet-url'
            },
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 403)

        self.client.force_login(self.mentor1)
        res_mentor = self.client.post(
            '/api/meetings/',
            {
                'title': 'AI Track Sync',
                'starts_at': timezone.now().isoformat(),
                'meetUrl': 'https://meet.google.com/ai-track-sync',
                'domain_id': self.domain1.id,
                'target_type': 'DOMAIN'
            },
            content_type='application/json'
        )
        self.assertEqual(res_mentor.status_code, 201)

    def test_cancel_meeting_ownership(self):
        # Mentor 1 cannot cancel Mentor 2's meeting
        self.client.force_login(self.mentor1)
        res_forbidden = self.client.post(f'/api/meetings/{self.meeting_cloud.id}/cancel/')
        self.assertEqual(res_forbidden.status_code, 403)

        # Admin can cancel
        self.client.force_login(self.admin)
        res_admin = self.client.post(f'/api/meetings/{self.meeting_cloud.id}/cancel/')
        self.assertEqual(res_admin.status_code, 200)
        self.meeting_cloud.refresh_from_db()
        self.assertEqual(self.meeting_cloud.status, 'CANCELLED')

