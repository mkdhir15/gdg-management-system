from django.test import TestCase, Client
from django.utils import timezone
from accounts.models import User
from events.models import Event, EventRegistration


class EventsTestCase(TestCase):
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

        self.event = Event.objects.create(
            title='Google Cloud Community Day',
            starts_at=timezone.now(),
            capacity=100,
            created_by=self.admin
        )

    def test_event_list(self):
        self.client.force_login(self.mentee)
        res = self.client.get('/api/events/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['count'], 1)
        self.assertEqual(res.json()['results'][0]['title'], 'Google Cloud Community Day')

    def test_create_event_permissions(self):
        # Mentor cannot create events (Admin/Lead only)
        self.client.force_login(self.mentor)
        res = self.client.post(
            '/api/events/',
            {'title': 'Unauthorized Workshop', 'starts_at': timezone.now().isoformat()},
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 403)

        # Admin can create events
        self.client.force_login(self.admin)
        res_admin = self.client.post(
            '/api/events/',
            {
                'title': 'Flutter Forward Summit',
                'starts_at': timezone.now().isoformat(),
                'type': 'Conference',
                'capacity': 250
            },
            content_type='application/json'
        )
        self.assertEqual(res_admin.status_code, 201)

    def test_rsvp_toggle(self):
        self.client.force_login(self.mentee)
        # 1. Register
        res1 = self.client.post(f'/api/events/{self.event.id}/rsvp/')
        self.assertEqual(res1.status_code, 200)
        self.assertTrue(res1.json()['is_registered'])
        self.assertEqual(res1.json()['rsvpCount'], 1)

        # 2. Unregister (toggle)
        res2 = self.client.post(f'/api/events/{self.event.id}/rsvp/')
        self.assertEqual(res2.status_code, 200)
        self.assertFalse(res2.json()['is_registered'])
        self.assertEqual(res2.json()['rsvpCount'], 0)

