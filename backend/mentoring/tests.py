from django.test import TestCase, Client
from accounts.models import User
from mentoring.models import Domain, DomainMembership, MentoringRelationship


class MentoringTestCase(TestCase):
    def setUp(self):
        self.client = Client()
        self.domain = Domain.objects.create(name='Web Development', slug='web-dev', description='Web dev track')
        
        self.admin = User.objects.create_user(
            email='admin@gdg.org', password='Password123!', role='ADMIN',
            first_name='Admin', last_name='User', must_change_password=False
        )
        self.lead = User.objects.create_user(
            email='lead@gdg.org', password='Password123!', role='LEAD',
            first_name='Lead', last_name='User', must_change_password=False
        )
        self.mentor1 = User.objects.create_user(
            email='mentor1@gdg.org', password='Password123!', role='MENTOR',
            first_name='Mentor', last_name='One', must_change_password=False
        )
        self.mentor2 = User.objects.create_user(
            email='mentor2@gdg.org', password='Password123!', role='MENTOR',
            first_name='Mentor', last_name='Two', must_change_password=False
        )
        self.mentee1 = User.objects.create_user(
            email='mentee1@gdg.org', password='Password123!', role='MENTEE',
            first_name='Mentee', last_name='One', must_change_password=False
        )
        self.mentee2 = User.objects.create_user(
            email='mentee2@gdg.org', password='Password123!', role='MENTEE',
            first_name='Mentee', last_name='Two', must_change_password=False
        )

        DomainMembership.objects.create(user=self.mentor1, domain=self.domain, role='MENTOR')
        DomainMembership.objects.create(user=self.mentee1, domain=self.domain, role='MENTEE')

        self.pairing = MentoringRelationship.objects.create(
            mentor=self.mentor1, mentee=self.mentee1, domain=self.domain, is_active=True
        )

    def test_domains_list_authenticated(self):
        self.client.force_login(self.mentee1)
        res = self.client.get('/api/mentoring/domains/')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data['count'], 1)
        self.assertEqual(data['results'][0]['slug'], 'web-dev')

    def test_domains_list_unauthenticated(self):
        res = self.client.get('/api/mentoring/domains/')
        self.assertEqual(res.status_code, 401)

    def test_mentors_list_privacy(self):
        # Admin sees email
        self.client.force_login(self.admin)
        res_admin = self.client.get('/api/mentoring/mentors/')
        self.assertEqual(res_admin.status_code, 200)
        self.assertIn('email', res_admin.json()['results'][0])

        # Mentee does NOT see email
        self.client.force_login(self.mentee1)
        res_mentee = self.client.get('/api/mentoring/mentors/')
        self.assertEqual(res_mentee.status_code, 200)
        self.assertNotIn('email', res_mentee.json()['results'][0])

    def test_mentees_list_idor_scoping(self):
        # Mentor 1 sees mentee 1 (their pairing)
        self.client.force_login(self.mentor1)
        res = self.client.get('/api/mentoring/mentees/')
        self.assertEqual(res.status_code, 200)
        mentee_ids = [m['id'] for m in res.json()['results']]
        self.assertIn(self.mentee1.id, mentee_ids)

        # Mentor 2 has no pairings -> should see 0 mentees
        self.client.force_login(self.mentor2)
        res_m2 = self.client.get('/api/mentoring/mentees/')
        self.assertEqual(res_m2.status_code, 200)
        self.assertEqual(res_m2.json()['count'], 0)

        # Mentee cannot access mentee list
        self.client.force_login(self.mentee1)
        res_mentee = self.client.get('/api/mentoring/mentees/')
        self.assertEqual(res_mentee.status_code, 403)

    def test_create_pairing_permissions(self):
        # Mentee cannot create pairing
        self.client.force_login(self.mentee1)
        res = self.client.post(
            '/api/mentoring/pairings/',
            {'mentor_id': self.mentor2.id, 'mentee_id': self.mentee2.id, 'domain_id': self.domain.id},
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 403)

        # Admin can create pairing
        self.client.force_login(self.admin)
        res_admin = self.client.post(
            '/api/mentoring/pairings/',
            {'mentor_id': self.mentor2.id, 'mentee_id': self.mentee2.id, 'domain_id': self.domain.id},
            content_type='application/json'
        )
        self.assertEqual(res_admin.status_code, 201)

        # Duplicate active pairing for same mentee in domain rejected
        res_dup = self.client.post(
            '/api/mentoring/pairings/',
            {'mentor_id': self.mentor1.id, 'mentee_id': self.mentee2.id, 'domain_id': self.domain.id},
            content_type='application/json'
        )
        self.assertEqual(res_dup.status_code, 400)

    def test_end_pairing(self):
        self.client.force_login(self.lead)
        res = self.client.post(f'/api/mentoring/pairings/{self.pairing.id}/end/')
        self.assertEqual(res.status_code, 200)
        self.pairing.refresh_from_db()
        self.assertFalse(self.pairing.is_active)
        self.assertIsNotNone(self.pairing.ended_on)

